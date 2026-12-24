import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { useEscapeKey } from "./useEscapeKey";

const FOCUSABLE_SELECTOR =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Perilaku dialog: tutup saat tombol Escape ditekan.
 *
 * Dipakai `FormDialog` (dan dialog lain). Listener hanya aktif saat
 * dialog terbuka dan selalu dibersihkan saat dialog tertutup/unmount.
 *
 * Bila `containerRef` diberikan (panel dialog), fokus dipindah ke
 * elemen `[data-dialog-initial-focus]` atau elemen fokusabel pertama
 * saat dialog dibuka, Tab/Shift+Tab berputar di dalam panel, dan
 * fokus dikembalikan ke elemen pembuka saat dialog ditutup.
 */
export function useDialog({
    open,
    onClose,
    containerRef,
}: {
    open: boolean;
    onClose: () => void;
    containerRef?: RefObject<HTMLElement | null>;
}) {
    useEscapeKey(onClose, open);

    const openerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!open || !containerRef) return undefined;
        const container = containerRef.current;
        if (!container) return undefined;

        openerRef.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const initialFocus =
            container.querySelector<HTMLElement>(
                "[data-dialog-initial-focus]",
            ) ?? container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
        initialFocus?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Tab") return;
            const focusable = [
                ...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
            ].filter((el) => el.offsetParent !== null);
            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            const opener = openerRef.current;
            openerRef.current = null;
            if (opener && opener.isConnected) opener.focus();
        };
    }, [open, containerRef]);
}
