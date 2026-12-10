import { useState } from "react";

/**
 * Toggle lihat/sembunyikan password. Dipakai form Login, Register,
 * dan Settings — sebelumnya masing-masing menyimpan `showPassword`
 * sendiri dengan pola yang sama. Satu hook, satu sumber perilaku:
 * satu tombol toggle mengendalikan semua field password yang
 * memakai state yang sama (mis. ketiga field di Settings).
 */
export function usePasswordVisibility(initialValue = false) {
    const [showPassword, setShowPassword] = useState(initialValue);

    const toggleShowPassword = () => setShowPassword((prev) => !prev);

    return { showPassword, toggleShowPassword };
}
