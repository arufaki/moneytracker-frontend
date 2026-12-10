import { useState } from "react";
import { useEscapeKey } from "./useEscapeKey";

export interface CardMenuState {
    isMenuOpen: boolean;
    isConfirmingDelete: boolean;
    setIsConfirmingDelete: (value: boolean) => void;
    closeMenu: () => void;
    handleToggleMenu: () => void;
}

/**
 * State menu titik-tiga pada kartu (Wallet, Category): buka/tutup menu,
 * konfirmasi hapus, dan tutup saat Escape ditekan.
 *
 * Kedua kartu sebelumnya menduplikasi state + listener Escape yang
 * identik. `onMoreClick` dipanggil setiap tombol menu ditekan,
 * seperti perilaku aslinya.
 */
export function useCardMenu<TItem>(
    item: TItem,
    onMoreClick?: (item: TItem) => void,
): CardMenuState {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

    useEscapeKey(() => {
        setIsMenuOpen(false);
        setIsConfirmingDelete(false);
    }, isMenuOpen);

    const closeMenu = () => {
        setIsMenuOpen(false);
        setIsConfirmingDelete(false);
    };

    const handleToggleMenu = () => {
        setIsMenuOpen((prev) => !prev);
        setIsConfirmingDelete(false);
        onMoreClick?.(item);
    };

    return {
        isMenuOpen,
        isConfirmingDelete,
        setIsConfirmingDelete,
        closeMenu,
        handleToggleMenu,
    };
}
