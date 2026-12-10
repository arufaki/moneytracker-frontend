import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface CategoriesSummaryProps {
  expenseCount: number;
  incomeCount: number;
}

const CategoriesSummary = ({
  expenseCount,
  incomeCount,
}: CategoriesSummaryProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Expense Summary Card */}
      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-[#FDECEF] text-danger flex items-center justify-center shrink-0">
          <ArrowDownRight className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="text-xs font-medium text-gray-500 block">
            Kategori Pengeluaran
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
            {expenseCount}{" "}
            <span className="text-sm sm:text-base font-normal text-gray-500">
              kategori
            </span>
          </div>
          <span className="text-xs text-gray-400 block mt-1">
            Untuk mencatat semua pengeluaranmu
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
            Kategori Pemasukan
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
            {incomeCount}{" "}
            <span className="text-sm sm:text-base font-normal text-gray-500">
              kategori
            </span>
          </div>
          <span className="text-xs text-gray-400 block mt-1">
            Untuk mencatat semua pemasukanmu
          </span>
        </div>
      </div>
    </div>
  );
};

export default CategoriesSummary;
