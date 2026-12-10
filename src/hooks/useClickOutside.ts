import { useEffect, useRef } from "react";
import type { RefObject } from "react";

/**
 * Panggil `handler` saat pointer ditekan di luar elemen `ref`, hanya
 * ketika `active`. Dipakai FilterMenu (tutup saat klik di luar menu).
 * Handler selalu dibaca lewat ref supaya listener tidak perlu
 * dipasang-ulang setiap render.
 */
export function useClickOutside<T extends HTMLElement>(
    ref: RefObject<T | null>,
    handler: () => void,
    active = true,
) {
    const handlerRef = useRef(handler);

    useEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        if (!active) return;
        const onPointerDown = (e: PointerEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                handlerRef.current();
            }
        };
        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [ref, active]);
}
