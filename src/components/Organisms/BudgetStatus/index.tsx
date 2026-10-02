import {
  ChevronDown,
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Gamepad2,
  FileText,
  PiggyBank,
  Folder,
} from "lucide-react";
import type { CategoryBreakdown } from "../../../data/dummyDashboard";

interface BudgetStatusProps {
  categories: CategoryBreakdown[];
}

const CATEGORY_ICON_CONFIG: Record<
  string,
  { icon: any; bg: string; text: string }
> = {
  Makanan: { icon: UtensilsCrossed, bg: "bg-rose-100/80", text: "text-[#F55172]" },
  Transportasi: { icon: Car, bg: "bg-sky-100/80", text: "text-sky-500" },
  Belanja: { icon: ShoppingBag, bg: "bg-amber-100/80", text: "text-amber-500" },
  Hiburan: { icon: Gamepad2, bg: "bg-indigo-100/80", text: "text-indigo-500" },
  Tagihan: { icon: FileText, bg: "bg-slate-100", text: "text-slate-500" },
  Tabungan: { icon: PiggyBank, bg: "bg-emerald-100/80", text: "text-[#43B581]" },
};

const BudgetStatus = ({ categories }: BudgetStatusProps) => {
  const formatRupiah = (val: number) =>
    `Rp ${val.toLocaleString("id-ID")}`;

  const getCategoryConfig = (name: string) => {
    return (
      CATEGORY_ICON_CONFIG[name] || {
        icon: Folder,
        bg: "bg-purple-100/80",
        text: "text-[#8A6BE0]",
      }
    );
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between h-full">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold font-heading text-gray-900">
          Status Budget
        </h3>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <span>Bulan Ini</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>
      </div>

      {/* List of Category Budgets */}
      <div className="space-y-4 flex-1 flex flex-col justify-center">
        {categories.map((cat) => {
          const config = getCategoryConfig(cat.category_name);
          const IconComponent = config.icon;
          const isOver = cat.is_over_budget || (cat.budget_limit > 0 && cat.total > cat.budget_limit);
          const progressPercent = cat.budget_limit > 0 
            ? Math.round((cat.total / cat.budget_limit) * 100) 
            : Math.round(cat.percentage);

          return (
            <div key={cat.category_name} className="space-y-2">
              <div className="flex items-center justify-between">
                {/* Left: Icon + Category Name + Limit */}
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl ${config.bg} ${config.text} flex items-center justify-center shrink-0`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <span className="font-semibold text-gray-900">
                      {cat.category_name}
                    </span>
                    {cat.budget_limit > 0 && (
                      <span className={isOver ? "text-rose-400 font-medium" : "text-gray-400"}>
                        / {formatRupiah(cat.budget_limit)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Badge / Percentage */}
                <div className="flex items-center gap-2">
                  {isOver && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100/80 text-[#F55172] text-[11px] font-semibold">
                      Over Budget
                    </span>
                  )}
                  <span
                    className={`text-xs font-bold ${
                      isOver ? "text-[#F55172]" : "text-[#43B581]"
                    }`}
                  >
                    {progressPercent}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOver ? "bg-[#F55172]" : "bg-[#43B581]"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(5, progressPercent))}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BudgetStatus;
