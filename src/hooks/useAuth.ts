/**
 * Hook konsumen AuthContext. Melempar kalau dipakai di luar
 * `<AuthProvider>` supaya kesalahan wiring ketahuan langsung saat
 * development, bukan sebagai `null` yang menyebar.
 */
import { useContext } from "react";
import { AuthContext } from "../context/auth-context";
import type { AuthContextValue } from "../context/auth-context";

export function useAuth(): AuthContextValue {
    const value = useContext(AuthContext);
    if (!value) {
        throw new Error("useAuth harus dipakai di dalam <AuthProvider>.");
    }
    return value;
}
