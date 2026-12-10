/**
 * Provider state auth.
 *
 * State awal dibaca LANGSUNG dari token store saat inisialisasi
 * (lazy `useState`), bukan di dalam effect, supaya tidak ada
 * `setState` sinkron di effect (aturan `react-hooks/set-state-in-effect`).
 * Pemulihan sesi di sini sinkron, jadi `isLoading` selalu `false`.
 *
 * Provider ini BELUM dipasang di router (Part 1), guard baru aktif
 * di Part 2 saat login beneran ada. Aplikasi tetap jalan persis
 * seperti sekarang setelah Part 1 merge.
 */
import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext, userFromToken } from "./auth-context";
import type { AuthContextValue, AuthUser } from "./auth-context";
import { authApi } from "../lib/api/services";
import { queryCache } from "../lib/api/queryCache";
import {
    clearTokens,
    getAccessToken,
    getRefreshToken,
    setTokens,
} from "../lib/api/tokenStore";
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
    const [authState, setAuthState] = useState<AuthState>(readStoredAuth);

    const login = useCallback(async (email: string, password: string) => {
        const tokens: AuthTokens = await authApi.login({ email, password });
        setTokens(tokens);
        setAuthState({
            user: userFromToken(tokens.access_token),
            accessToken: tokens.access_token,
        });
    }, []);

    const refresh = useCallback(async () => {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
            throw new Error("Sesi sudah berakhir. Silakan login kembali.");
        }
        const tokens: AuthTokens = await authApi.refresh(refreshToken);
        setTokens(tokens);
        setAuthState({
            user: userFromToken(tokens.access_token),
            accessToken: tokens.access_token,
        });
    }, []);

    const logout = useCallback(async () => {
        const refreshToken = getRefreshToken();
        try {
            if (refreshToken) await authApi.logout(refreshToken);
        } catch {
            // Logout lokal tetap jalan walau server gagal
            // (mis. refresh token sudah kedaluwarsa).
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
            // Pemulihan sesi sinkron (lazy useState di atas).
            isLoading: false,
            login,
            logout,
            refresh,
            syncSession,
        }),
        [authState, login, logout, refresh, syncSession],
    );

    return <AuthContext value={value}>{children}</AuthContext>;
}
