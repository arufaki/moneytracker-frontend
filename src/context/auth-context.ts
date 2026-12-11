/**
 * Objek context + tipe auth. Dipisah dari `AuthContext.tsx` supaya file
 * provider hanya mengekspor komponen (aturan `react-refresh`).
 *
 * Batasan yang disadari: backend TIDAK punya endpoint profil, dan klaim
 * JWT hanya berisi `user_id`, jadi `user` di sini hanya `{ id }`.
 * Email/nama tidak tersedia dari backend; jangan ditebak dari form
 * login. `isAuthenticated` berarti "ada access token tersimpan";
 * token kedaluwarsa baru ketahuan saat request pertama dijawab 401
 * oleh server (client lalu mencoba refresh).
 */
import { createContext } from "react";
import { decodeAccessToken } from "../lib/api/tokenStore";

export interface AuthUser {
    id: number;
}

export interface AuthContextValue {
    user: AuthUser | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    /** Gagal boot sesaat (network/timeout/5xx) setelah semua retry; null kalau tidak ada. */
    bootError: string | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
    /** Ulangi pemulihan sesi boot (dipakai tombol "Coba lagi"). */
    retryBoot: () => void;
    /**
     * Baca ulang token dari token store ke state (dipakai alur yang
     * menyimpan token tanpa lewat `login`, mis. callback Google OAuth).
     */
    syncSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Identitas tampilan dari payload JWT (tanpa verifikasi signature).
 * Keputusan otentikasi/otorisasi tetap di server.
 */
export function userFromToken(accessToken: string): AuthUser | null {
    const decoded = decodeAccessToken(accessToken);
    return decoded ? { id: decoded.user_id } : null;
}
