/**
 * Provider state auth: Silent Refresh Pattern.
 *
 * Saat boot, provider mencoba silent refresh dari cookie HttpOnly
 * (backend) dengan `isLoading: true`, tidak ada flash login saat
 * reload kalau sesi masih berlaku. Gagal refresh = belum login,
 * bukan error: halaman login yang tampil.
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
import { queryCache } from "../lib/api/queryCache";
import { clearTokens, getAccessToken, setTokens } from "../lib/api/tokenStore";
import type { AuthTokens } from "../lib/api/types";

interface AuthState {
    user: AuthUser | null;
    accessToken: string | null;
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

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const tokens: AuthTokens = await authApi.refresh();
                if (cancelled) return;
                setTokens(tokens);
                setAuthState({
                    user: userFromToken(tokens.access_token),
                    accessToken: tokens.access_token,
                });
            } catch {
                if (cancelled) return;
                clearTokens();
                setAuthState({ user: null, accessToken: null });
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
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
        setAuthState(readStoredAuth());
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user: authState.user,
            accessToken: authState.accessToken,
            isAuthenticated: authState.accessToken !== null,
            isLoading,
            login,
            logout,
            refresh,
            syncSession,
        }),
        [authState, isLoading, login, logout, refresh, syncSession],
    );

    return <AuthContext value={value}>{children}</AuthContext>;
}
