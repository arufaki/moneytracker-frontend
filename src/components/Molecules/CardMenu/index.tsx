import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { CardMenuState } from "../../../hooks/useCardMenu";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface CardMenuProps {
    /** Label tombol menu, mis. "Opsi wallet GoPay". */
    menuLabel: string;
    /** Teks konfirmasi hapus, mis. "Hapus wallet GoPay?". */
    deleteConfirmText: string;
    menu: CardMenuState;
    /** Opsional: kalau tidak diisi, tombol Edit tidak tampil. */
    onEdit?: () => void;
    onDelete: () => void;
}

/**
 * Menu titik-tiga pada kartu (Edit / Hapus + konfirmasi hapus).
 * Dipakai `WalletCard` dan `CategoryCard` yang sebelumnya
 * menduplikasi markup menu, overlay, dan tombol yang identik.
 */
const CardMenu = ({ menuLabel, deleteConfirmText, menu, onEdit, onDelete }: CardMenuProps) => {
    const { t } = useDisplaySettings();
    return (
        <div className="relative shrink-0">
            <button
                type="button"
                aria-label={menuLabel}
                aria-haspopup="menu"
                aria-expanded={menu.isMenuOpen}
                onClick={menu.handleToggleMenu}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:text-gray-600 hover:bg-slate-100 cursor-pointer transition-colors"
            >
                <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
            </button>

            {menu.isMenuOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={menu.closeMenu} />
                    <div
                        role="menu"
                        className="absolute right-0 top-full mt-1 w-44 origin-top-right bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20 motion-safe:animate-menu-in"
                    >
                        {menu.isConfirmingDelete ? (
                            <>
                                <p className="px-3.5 py-2 text-xs font-medium text-gray-700">
                                    {deleteConfirmText}
                                </p>
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        menu.closeMenu();
                                        onDelete();
                                    }}
                                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
                                    <span>{t("common.yesDelete")}</span>
                                </button>
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => menu.setIsConfirmingDelete(false)}
                                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                                >
                                    <span>{t("common.cancel")}</span>
                                </button>
                            </>
                        ) : (
                            <>
                                {onEdit !== undefined && (
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            menu.closeMenu();
                                            onEdit();
                                        }}
                                        className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                                    >
                                        <Pencil className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                                        <span>{t("common.edit")}</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => menu.setIsConfirmingDelete(true)}
                                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
                                    <span>{t("common.delete")}</span>
                                </button>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default CardMenu;
