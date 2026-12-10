import { useEffect, useRef } from "react";

/**
 * Panggil `handler` saat tombol Escape ditekan, hanya ketika `active`.
 *
 * Dipakai dialog, menu kartu, FilterMenu, dan ChatSidebar — sebelumnya
 * masing-masing memasang listener `keydown` sendiri dengan pola yang
 * sama. Handler selalu dibaca lewat ref supaya listener tidak perlu
 * dipasang-ulang setiap render, dan selalu memanggil handler terbaru.
 */
export function useEscapeKey(handler: () => void, active = true) {
    const handlerRef = useRef(handler);

    useEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        if (!active) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") handlerRef.current();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [active]);
}
