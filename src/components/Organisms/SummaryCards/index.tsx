import { TrendingUp, Wallet } from "lucide-react";
import type { SummaryData } from "../../../data/dummyDashboard";

interface SummaryCardsProps {
    data: SummaryData;
}

const SummaryCards = ({ data }: SummaryCardsProps) => {
    const formatRupiah = (val: number) => `Rp ${val.toLocaleString("id-ID")}`;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Income */}
            <div className="relative overflow-hidden bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between min-h-35">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-100/80 flex items-center justify-center text-secondary shrink-0">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-medium text-gray-400 block mb-1">Total Income</span>
                        <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900">{formatRupiah(data.income)}</h2>
                    </div>
                </div>
                <div className="mt-4 flex items-center text-xs font-semibold text-secondary gap-1">
                    <span>↗</span>
                    <span>+{data.income_growth_percentage ?? 12}% dari bulan lalu</span>
                </div>
                {/* Decorative soft gradient at bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-3 bg-linear-to-r from-emerald-100/60 via-emerald-200/40 to-emerald-100/20 rounded-b-3xl" />
            </div>

            {/* Total Expense */}
            <div className="relative overflow-hidden bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between min-h-35">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-rose-100/80 flex items-center justify-center text-danger shrink-0">
                        <TrendingUp className="w-6 h-6 rotate-45" />
                    </div>
                    <div>
                        <span className="text-xs font-medium text-gray-400 block mb-1">Total Expense</span>
                        <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900">{formatRupiah(data.expense)}</h2>
                    </div>
                </div>
                <div className="mt-4 flex items-center text-xs font-semibold text-danger gap-1">
                    <span>↗</span>
                    <span>+{data.expense_growth_percentage ?? 8}% dari bulan lalu</span>
                </div>
                {/* Decorative soft gradient at bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-3 bg-linear-to-r from-rose-100/60 via-rose-200/40 to-rose-100/20 rounded-b-3xl" />
            </div>

            {/* Net Balance */}
            <div className="relative overflow-hidden bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between min-h-35">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-100/80 flex items-center justify-center text-primary shrink-0">
                        <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-medium text-gray-400 block mb-1">Net Balance</span>
                        <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900">{formatRupiah(data.net_balance)}</h2>
                    </div>
                </div>
                <div className="mt-4 flex items-center text-xs font-semibold text-primary gap-1">
                    <span>↗</span>
                    <span>+{data.net_balance_growth_percentage ?? 15}% dari bulan lalu</span>
                </div>
                {/* Decorative soft gradient at bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-3 bg-linear-to-r from-purple-100/60 via-purple-200/40 to-purple-100/20 rounded-b-3xl" />
            </div>
        </div>
    );
};

export default SummaryCards;
