import { useEffect, useState } from "react";
import {
    MoreHorizontal,
    UtensilsCrossed,
    Car,
    ShoppingBag,
    Gamepad2,
    FileText,
    Wallet,
    Tag,
    Pencil,
    Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CategoryItem } from "../../../data/dummyCategories";

interface VisualConfig {
    icon: LucideIcon;
    bg: string;
    color: string;
}

const CATEGORY_VISUALS: Record<string, VisualConfig> = {
    makanan: { icon: UtensilsCrossed, bg: "bg-[#FDECEF]", color: "text-[#F55172]" },
    transportasi: { icon: Car, bg: "bg-[#E1F7FC]", color: "text-[#00AED6]" },
    belanja: { icon: ShoppingBag, bg: "bg-[#FEF4E8]", color: "text-[#F59E0B]" },
    hiburan: { icon: Gamepad2, bg: "bg-[#F0ECFC]", color: "text-[#8A6BE0]" },
    tagihan: { icon: FileText, bg: "bg-[#F1F5F9]", color: "text-[#64748B]" },
    gaji: { icon: Wallet, bg: "bg-[#E8F8F0]", color: "text-[#10B981]" },
};

const getCategoryVisual = (name: string): VisualConfig => {
    return (
        CATEGORY_VISUALS[name.toLowerCase().trim()] || {
            icon: Tag,
            bg: "bg-[#F1F5F9]",
            color: "text-[#64748B]",
        }
    );
};

interface CategoryCardProps {
    category: CategoryItem;
    onMoreClick?: (category: CategoryItem) => void;
    onEdit?: (category: CategoryItem) => void;
    onDelete?: (category: CategoryItem) => void;
}

const CategoryCard = ({ category, onMoreClick, onEdit, onDelete }: CategoryCardProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const visual = getCategoryVisual(category.name);
    const Icon = visual.icon;
    const isIncome = category.type === "income";

    useEffect(() => {
        if (!isMenuOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsMenuOpen(false);
                setIsConfirmingDelete(false);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isMenuOpen]);

    const closeMenu = () => {
        setIsMenuOpen(false);
        setIsConfirmingDelete(false);
    };

    const handleToggleMenu = () => {
        setIsMenuOpen((prev) => !prev);
        setIsConfirmingDelete(false);
        onMoreClick?.(category);
    };

    return (
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100/80 flex items-start justify-between gap-2 transition-shadow hover:shadow-md">
            <div className="flex items-start gap-4 min-w-0">
                <div className={`w-12 h-12 rounded-xl ${visual.bg} ${visual.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <h3 className="text-sm font-bold font-heading text-gray-900 truncate">{category.name}</h3>
                    <div className="mt-1">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${isIncome ? "bg-[#E8F8F0] text-[#10B981]" : "bg-[#FDECEF] text-danger"}`}>
                            {isIncome ? "Pemasukan" : "Pengeluaran"}
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">{category.description || (isIncome ? "Kategori pemasukan" : "Kategori pengeluaran")}</p>
                </div>
            </div>

            <div className="relative shrink-0">
                <button
                    type="button"
                    aria-label={`Opsi kategori ${category.name}`}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    onClick={handleToggleMenu}
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:text-gray-600 hover:bg-slate-100 cursor-pointer transition-colors"
                >
                    <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
                </button>

                {isMenuOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-10"
                            onClick={closeMenu}
                        />
                        <div role="menu" className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20">
                            {isConfirmingDelete ? (
                                <>
                                    <p className="px-3.5 py-2 text-xs font-medium text-gray-700">
                                        Hapus kategori {category.name}?
                                    </p>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onDelete?.(category);
                                        }}
                                        className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
                                        <span>Ya, hapus</span>
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => setIsConfirmingDelete(false)}
                                        className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                                    >
                                        <span>Batal</span>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onEdit?.(category);
                                        }}
                                        className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                                    >
                                        <Pencil className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                                        <span>Edit</span>
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => setIsConfirmingDelete(true)}
                                        className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
                                        <span>Hapus</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default CategoryCard;
