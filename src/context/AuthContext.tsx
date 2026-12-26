/**
 * Provider state auth: Silent Refresh Pattern.
 *
 * Saat boot, provider mencoba silent refresh dari cookie HttpOnly
 * (backend) dengan `isLoading: true`, tidak ada flash login saat
 * reload kalau sesi masih berlaku.
 *
 * Kegagalan boot dibedakan: 400/401/403 = sesi memang tidak ada
 * (belum login) → halaman login yang tampil. Kegagalan sesaat
 * (network/timeout/5xx, mis. backend cold start) dicoba ulang
 * 2 kali dengan jeda, dan kalau tetap gagal menampilkan state
 * error dengan tombol coba lagi, bukan langsung ke `/login`.
 *
 * Access token hanya di memori (tokenStore); refresh token tidak
 * pernah ada di JS. `ProtectedRoute` sudah menampilkan spinner
 * selama `isLoading`, jadi tidak ada request API yang jalan
 * sebelum pemulihan sesi selesai.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext, userFromToken } from "./auth-context";
import type { AuthContextValue, AuthUser } from "./auth-context";
import { authApi } from "../lib/api/services";
import { ApiError } from "../lib/api/client";
import { queryCache } from "../lib/api/queryCache";
import { clearTokens, getAccessToken, setTokens } from "../lib/api/tokenStore";
import type { AuthTokens } from "../lib/api/types";
import { translate } from "../i18n/dictionary";

interface AuthState {
    user: AuthUser | null;
    accessToken: string | null;
}

/** Timeout boot refresh lebih panjang: cold start Vercel + Neon bisa >15 detik. */
const BOOT_REFRESH_TIMEOUT_MS = 20_000;
/** Jeda sebelum percobaan ulang ke-2 dan ke-3 (total 3 percobaan). */
const BOOT_RETRY_DELAYS_MS = [1_000, 2_000];

/**
 * Kegagalan sesaat (boleh dicoba lagi): timeout, jaringan, atau 5xx.
 * 400/401/403 = sesi memang tidak ada/tidak berlaku → bukan transient.
 * Error tak dikenal dianggap sesaat supaya tidak langsung logout.
 */
function isTransientBootError(error: unknown): boolean {
    if (error instanceof ApiError) {
        if (error.status === 400 || error.status === 401 || error.status === 403) {
            return false;
        }
        if (error.code === "TIMEOUT" || error.code === "NETWORK_ERROR") {
            return true;
        }
        return error.status !== undefined && error.status >= 500;
    }
    return true;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

/**
 * Satu rangkaian percobaan boot (dengan retry), didedup di level modul
 * supaya double-effect StrictMode tidak merotasi token dua kali.
 */
let bootRefreshPromise: Promise<AuthTokens> | null = null;

async function bootRefreshOnce(): Promise<AuthTokens> {
    if (bootRefreshPromise) return bootRefreshPromise;
    bootRefreshPromise = (async (): Promise<AuthTokens> => {
        let lastError: unknown = null;
        for (let attempt = 0; attempt <= BOOT_RETRY_DELAYS_MS.length; attempt++) {
            if (attempt > 0) {
                await sleep(BOOT_RETRY_DELAYS_MS[attempt - 1] ?? 0);
            }
            try {
                return await authApi.refresh(BOOT_REFRESH_TIMEOUT_MS);
            } catch (error) {
                lastError = error;
                if (!isTransientBootError(error)) throw error;
            }
        }
        throw lastError;
    })();
    try {
        return await bootRefreshPromise;
    } finally {
        bootRefreshPromise = null;
    }
}

function readStoredAuth(): AuthState {
    const token = getAccessToken();
    return { user: token ? userFromToken(token) : null, accessToken: token };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        accessToken: null,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [bootError, setBootError] = useState<string | null>(null);
    const [bootAttempt, setBootAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        // Token saat boot mulai. Kalau selama boot berjalan sesi baru
        // terbentuk lewat jalur lain (penukaran kode Google di
        // /auth-callback, atau login manual), hasil boot yang datang
        // belakangan tidak boleh menimpa atau menghapus sesi baru itu.
        const tokenAtBootStart = getAccessToken();
        const sessionChangedDuringBoot = (): boolean =>
            getAccessToken() !== tokenAtBootStart;
        (async () => {
            try {
                const tokens = await bootRefreshOnce();
                if (cancelled || sessionChangedDuringBoot()) return;
                setTokens(tokens);
                setAuthState({
                    user: userFromToken(tokens.access_token),
                    accessToken: tokens.access_token,
                });
            } catch (error) {
                if (cancelled || sessionChangedDuringBoot()) return;
                clearTokens();
                setAuthState({ user: null, accessToken: null });
                if (isTransientBootError(error)) {
                    setBootError(
                        translate("error.network"),
                    );
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [bootAttempt]);

    const retryBoot = useCallback(() => {
        setIsLoading(true);
        setBootError(null);
        setBootAttempt((n) => n + 1);
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const tokens: AuthTokens = await authApi.login({ email, password });
        setTokens(tokens);
        setAuthState({
            user: userFromToken(tokens.access_token),
            accessToken: tokens.access_token,
        });
    }, []);

    const refresh = useCallback(async () => {
        const tokens: AuthTokens = await authApi.refresh();
        setTokens(tokens);
        setAuthState({
            user: userFromToken(tokens.access_token),
            accessToken: tokens.access_token,
        });
    }, []);

    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } catch {
            // Logout lokal tetap jalan walau server gagal
            // (mis. sesi sudah kedaluwarsa).
        }
        clearTokens();
        queryCache.clear();
        setAuthState({ user: null, accessToken: null });
    }, []);

    const syncSession = useCallback(() => {
        const stored = readStoredAuth();
        setAuthState(stored);
        if (stored.accessToken !== null) {
            // Sesi sudah terbentuk (mis. penukaran kode Google):
            // state boot lama tidak boleh menahan pengguna di
            // spinner/error pemulihan sesi.
            setBootError(null);
            setIsLoading(false);
        }
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user: authState.user,
            accessToken: authState.accessToken,
            isAuthenticated: authState.accessToken !== null,
            isLoading,
            bootError,
            login,
            logout,
            refresh,
            retryBoot,
            syncSession,
        }),
        [
            authState,
            isLoading,
            bootError,
            login,
            logout,
            refresh,
            retryBoot,
            syncSession,
        ],
    );

    return <AuthContext value={value}>{children}</AuthContext>;
}
