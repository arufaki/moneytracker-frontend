import { useEffect, useState } from "react";

/**
 * Kehadiran elemen dengan animasi keluar (dialog/sheet): saat
 * `open` berubah false, elemen tetap dirender sebentar dengan
 * status `isClosing` supaya animasi keluar sempat jalan, baru
 * dilepas dari DOM. Tanpa ini dialog hilang mendadak saat ditutup
 * walau animasi masuknya halus.
 *
 * Pemanggil memakai `isClosing` untuk kelas animasi keluar dan
 * `pointer-events-none`, dan tetap memanggil `useDialog` dengan
 * `open` asli supaya fokus langsung kembali ke pembuka.
 */
export function usePresence(open: boolean, exitMs = 180) {
    const [state, setState] = useState({
        rendered: open,
        isClosing: false,
        prevOpen: open,
    });

    // Penyesuaian state saat render (pola resmi React untuk state
    // yang mengikuti prop), bukan setState di effect.
    if (state.prevOpen !== open) {
        setState({
            prevOpen: open,
            rendered: open ? true : state.rendered,
            isClosing: !open && state.rendered,
        });
    }

    const { rendered, isClosing } = state;

    useEffect(() => {
        if (!isClosing) return undefined;
        // Reduced motion: kelas animasi keluar tidak jalan
        // (motion-safe), jadi lepas hampir seketika.
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        const timer = window.setTimeout(
            () => {
                setState((prev) => ({ ...prev, rendered: false, isClosing: false }));
            },
            reduceMotion ? 0 : exitMs,
        );
        return () => window.clearTimeout(timer);
    }, [isClosing, exitMs]);

    return { rendered, isClosing };
}
