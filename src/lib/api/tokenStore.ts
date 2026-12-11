/**
 * Penyimpanan token auth: Silent Refresh Pattern.
 *
 * - Access token HANYA di memori (variabel modul). Hilang saat tab
 *   ditutup/reload, dipulihkan lewat silent refresh (cookie HttpOnly).
 * - Refresh token TIDAK PERNAH ada di JS: hidup di cookie HttpOnly
 *   yang diset backend (`Path=/auth/`), dikirim browser otomatis
 *   bersama `credentials: 'include'`.
 * - Key localStorage lama (`moneytracker.access_token`,
 *   `moneytracker.refresh_token`) dihapus sekali saat modul dimuat,
 *   supaya token lama tidak tertinggal di perangkat user.
 *
 * `decodeAccessToken` HANYA untuk identitas tampilan (mis. `user.id`
 * di AuthContext). Keputusan otentikasi/otorisasi tetap di server,
 * token yang tidak valid akan ditolak backend dengan 401.
 */
import type { AuthTokens } from "./types";

const LEGACY_ACCESS_TOKEN_KEY = "moneytracker.access_token";
const LEGACY_REFRESH_TOKEN_KEY = "moneytracker.refresh_token";

let accessTokenCache: string | null = null;

// Hapus token lama dari localStorage (migrasi dari pola lama).
if (typeof localStorage !== "undefined") {
    try {
        localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
        localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
    } catch {
        // Storage diblokir: tidak ada yang perlu dibersihkan.
    }
}

export function getAccessToken(): string | null {
    return accessTokenCache;
}

export function setTokens(tokens: AuthTokens): void {
    accessTokenCache = tokens.access_token;
}

export function clearTokens(): void {
    accessTokenCache = null;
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
