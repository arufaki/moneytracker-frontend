import { useEscapeKey } from "./useEscapeKey";

/**
 * Perilaku dialog: tutup saat tombol Escape ditekan.
 *
 * Dipakai `FormDialog` (dan dialog lain). Listener hanya aktif saat
 * dialog terbuka dan selalu dibersihkan saat dialog tertutup/unmount.
 */
export function useDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
    useEscapeKey(onClose, open);
}
