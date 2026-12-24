/**
 * Kelas gerak bersama untuk semua dialog/sheet supaya masuk dan
 * keluarnya konsisten: overlay memudar, panel naik halus dari
 * bawah di mobile (bottom-sheet) dan membesar sangat kecil di
 * desktop. Hanya transform/opacity, 180-240ms, dan mati total
 * saat pengguna memilih reduced motion (varian motion-safe).
 * Keyframes-nya didefinisikan di `src/index.css` (@theme).
 */

export function dialogOverlayClass(isClosing: boolean): string {
    return `absolute inset-0 cursor-pointer bg-slate-900/40 ${
        isClosing
            ? "pointer-events-none opacity-0 motion-safe:animate-overlay-out"
            : "motion-safe:animate-overlay-in"
    }`;
}

export function dialogPanelClass(isClosing: boolean): string {
    return isClosing
        ? "pointer-events-none opacity-0 motion-safe:animate-dialog-out"
        : "motion-safe:animate-dialog-in sm:motion-safe:animate-dialog-pop-in";
}
