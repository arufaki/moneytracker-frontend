import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface CategoriesSummaryProps {
  expenseCount: number;
  incomeCount: number;
}

const CategoriesSummary = ({
  expenseCount,
  incomeCount,
}: CategoriesSummaryProps) => {
  const { t } = useDisplaySettings();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Expense Summary Card */}
      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-[#FDECEF] text-danger flex items-center justify-center shrink-0">
          <ArrowDownRight className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="text-xs font-medium text-gray-500 block">
            {t("categories.expenseCategories")}
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
            {expenseCount}{" "}
            <span className="text-sm sm:text-base font-normal text-gray-500">
              {t("categories.unit")}
            </span>
          </div>
          <span className="text-xs text-gray-400 block mt-1">
            {t("categories.expenseHint")}
          </span>
        </div>
      </div>

      {/* Income Summary Card */}
      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-[#E8F8F0] text-[#10B981] flex items-center justify-center shrink-0">
          <ArrowUpRight className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="text-xs font-medium text-gray-500 block">
            {t("categories.incomeCategories")}
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
            {incomeCount}{" "}
            <span className="text-sm sm:text-base font-normal text-gray-500">
              {t("categories.unit")}
            </span>
          </div>
          <span className="text-xs text-gray-400 block mt-1">
            {t("categories.incomeHint")}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CategoriesSummary;
