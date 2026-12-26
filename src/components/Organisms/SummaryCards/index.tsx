import { TrendingUp, Wallet, ArrowUpRight } from "lucide-react";
import type { MonthlySummary } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

/** Ringkasan API + persen pertumbuhan opsional (API belum menyediakan). */
type SummaryData = MonthlySummary & {
    income_growth_percentage?: number;
    expense_growth_percentage?: number;
    net_balance_growth_percentage?: number;
};

interface SummaryCardsProps {
    data: SummaryData;
}

export const SummaryCards = ({ data }: SummaryCardsProps) => {
    const { t, formatMoney } = useDisplaySettings();
    const cards = [
        {
            key: "income",
            label: t("summary.totalIncome"),
            amount: data.income,
            growth: data.income_growth_percentage,
            icon: TrendingUp,
            iconClass: "",
            bgClass: "bg-emerald-100/80",
            textClass: "text-secondary",
        },
        {
            key: "expense",
            label: t("summary.totalExpense"),
            amount: data.expense,
            growth: data.expense_growth_percentage,
            icon: TrendingUp,
            iconClass: "rotate-45",
            bgClass: "bg-rose-100/80",
            textClass: "text-danger",
        },
        {
            key: "net_balance",
            label: t("summary.netBalance"),
            amount: data.net_balance,
            growth: data.net_balance_growth_percentage,
            icon: Wallet,
            iconClass: "",
            bgClass: "bg-purple-100/80",
            textClass: "text-primary",
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {cards.map((card) => {
                const IconComponent = card.icon;
                return (
                    <div key={card.key} className="relative overflow-hidden bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between min-h-35">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full ${card.bgClass} flex items-center justify-center ${card.textClass} shrink-0`}>
                                <IconComponent className={`w-6 h-6 ${card.iconClass}`} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <span className="text-xs font-medium text-gray-400 block mb-1">{card.label}</span>
                                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold font-heading text-gray-900">{formatMoney(card.amount)}</h2>
                            </div>
                        </div>
                        {card.growth !== undefined ? (
                            <div className={`mt-4 flex items-center text-xs font-semibold ${card.textClass} gap-1`}>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t("summary.vsLastMonth", { percent: String(card.growth) })}</span>
                            </div>
                        ) : (
                            <div className="mt-4 text-xs font-medium text-gray-400">{t("summary.noLastMonth")}</div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default SummaryCards;
