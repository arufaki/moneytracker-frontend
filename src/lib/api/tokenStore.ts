/**
 * Penyimpanan token auth.
 *
 * Trade-off yang disadari: backend mengirim token sebagai JSON (tidak ada
 * opsi cookie httpOnly), jadi satu-satunya cara mempertahankan sesi antar
 * reload di SPA ini adalah localStorage. Untuk membatasi risiko:
 * - Access token berumur pendek (15 menit, dari `JWT_EXPIRY_MINUTES`)
 *   dan dirotasi tiap refresh; token TIDAK PERNAH di-log.
 * - Access token juga di-cache in-memory supaya tidak dibaca dari
 *   localStorage di setiap request.
 * - `clearTokens()` dipanggil saat logout dan saat refresh gagal (401).
 *
 * Semua akses localStorage dibungkus try/catch dan dicek
 * ketersediaannya, supaya modul ini tetap jalan di Node (smoke test)
 * dan di browser dengan storage yang diblokir.
 */
import type { AuthTokens } from "./types";

const ACCESS_TOKEN_KEY = "moneytracker.access_token";
const REFRESH_TOKEN_KEY = "moneytracker.refresh_token";

let accessTokenCache: string | null = null;
let refreshTokenCache: string | null = null;
let cacheLoaded = false;

function isStorageAvailable(): boolean {
    try {
        return typeof localStorage !== "undefined" && localStorage !== null;
    } catch {
        return false;
    }
}

function readStored(key: string): string | null {
    if (!isStorageAvailable()) return null;
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStored(key: string, value: string | null): void {
    if (!isStorageAvailable()) return;
    try {
        if (value === null) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, value);
        }
    } catch {
        // Storage penuh/diblokir: sesi tetap jalan in-memory.
    }
}

function loadCacheOnce(): void {
    if (cacheLoaded) return;
    accessTokenCache = readStored(ACCESS_TOKEN_KEY);
    refreshTokenCache = readStored(REFRESH_TOKEN_KEY);
    cacheLoaded = true;
}

export function getAccessToken(): string | null {
    loadCacheOnce();
    return accessTokenCache;
}

export function getRefreshToken(): string | null {
    loadCacheOnce();
    return refreshTokenCache;
}

export function setTokens(tokens: AuthTokens): void {
    loadCacheOnce();
    accessTokenCache = tokens.access_token;
    refreshTokenCache = tokens.refresh_token;
    writeStored(ACCESS_TOKEN_KEY, tokens.access_token);
    writeStored(REFRESH_TOKEN_KEY, tokens.refresh_token);
}

export function clearTokens(): void {
    accessTokenCache = null;
    refreshTokenCache = null;
    writeStored(ACCESS_TOKEN_KEY, null);
    writeStored(REFRESH_TOKEN_KEY, null);
}

export interface DecodedAccessToken {
    user_id: number;
    exp: number;
    iat: number;
}

/**
 * Membaca payload JWT tanpa verifikasi signature.
 *
 * HANYA untuk identitas tampilan (mis. `user.id` di AuthContext).
 * Keputusan otentikasi/otorisasi tetap di server, token yang tidak
 * valid akan ditolak backend dengan 401.
 */
export function decodeAccessToken(token: string): DecodedAccessToken | null {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const payload = parts[1] ?? "";
        let base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        while (base64.length % 4 !== 0) base64 += "=";
        const parsed: unknown = JSON.parse(atob(base64));
        if (!parsed || typeof parsed !== "object") return null;
        const claims = parsed as {
            user_id?: unknown;
            exp?: unknown;
            iat?: unknown;
        };
        if (
            typeof claims.user_id !== "number" ||
            typeof claims.exp !== "number" ||
            typeof claims.iat !== "number"
        ) {
            return null;
        }
        return { user_id: claims.user_id, exp: claims.exp, iat: claims.iat };
    } catch {
        return null;
    }
}
