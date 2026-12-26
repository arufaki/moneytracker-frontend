import {
    UtensilsCrossed,
    Car,
    ShoppingBag,
    Gamepad2,
    FileText,
    Wallet,
    Tag,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category } from "../../../lib/api/types";
import CardMenu from "../CardMenu";
import { useCardMenu } from "../../../hooks/useCardMenu";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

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
    category: Category;
    onMoreClick?: (category: Category) => void;
    onDelete?: (category: Category) => void;
}

/**
 * Kartu kategori: menu Hapus saja, backend tidak punya endpoint ubah
 * kategori. Baris deskripsi dihapus, API tidak mengembalikan deskripsi.
 */
const CategoryCard = ({ category, onMoreClick, onDelete }: CategoryCardProps) => {
    const { t } = useDisplaySettings();
    const menu = useCardMenu(category, onMoreClick);
    const visual = getCategoryVisual(category.name);
    const Icon = visual.icon;
    const isIncome = category.type === "income";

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
                            {isIncome ? t("common.income") : t("common.expense")}
                        </span>
                    </div>
                </div>
            </div>

            <CardMenu
                menuLabel={t("categories.options", { name: category.name })}
                deleteConfirmText={t("categories.deleteConfirm", { name: category.name })}
                menu={menu}
                onDelete={() => onDelete?.(category)}
            />
        </div>
    );
};

export default CategoryCard;
