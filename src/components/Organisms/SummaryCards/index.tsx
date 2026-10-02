import { TrendingUp, Wallet } from "lucide-react";
import type { SummaryData } from "../../../data/dummyDashboard";
import { formatRupiah } from "../../../utils/format";

interface SummaryCardsProps {
  data: SummaryData;
}

export const SummaryCards = ({ data }: SummaryCardsProps) => {
  const cards = [
    {
      key: "income",
      label: "Total Income",
      amount: data.income,
      growth: data.income_growth_percentage ?? 12,
      icon: TrendingUp,
      iconClass: "",
      bgClass: "bg-emerald-100/80",
      textClass: "text-secondary",
      gradientClass: "from-emerald-100/60 via-emerald-200/40 to-emerald-100/20",
    },
    {
      key: "expense",
      label: "Total Expense",
      amount: data.expense,
      growth: data.expense_growth_percentage ?? 8,
      icon: TrendingUp,
      iconClass: "rotate-45",
      bgClass: "bg-rose-100/80",
      textClass: "text-danger",
      gradientClass: "from-rose-100/60 via-rose-200/40 to-rose-100/20",
    },
    {
      key: "net_balance",
      label: "Net Balance",
      amount: data.net_balance,
      growth: data.net_balance_growth_percentage ?? 15,
      icon: Wallet,
      iconClass: "",
      bgClass: "bg-purple-100/80",
      textClass: "text-primary",
      gradientClass: "from-purple-100/60 via-purple-200/40 to-purple-100/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <div
            key={card.key}
            className="relative overflow-hidden bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between min-h-35"
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-full ${card.bgClass} flex items-center justify-center ${card.textClass} shrink-0`}
              >
                <IconComponent className={`w-6 h-6 ${card.iconClass}`} />
              </div>
              <div>
                <span className="text-xs font-medium text-gray-400 block mb-1">
                  {card.label}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900">
                  {formatRupiah(card.amount)}
                </h2>
              </div>
            </div>
            <div
              className={`mt-4 flex items-center text-xs font-semibold ${card.textClass} gap-1`}
            >
              <span>↗</span>
              <span>+{card.growth}% dari bulan lalu</span>
            </div>
            {/* Decorative soft gradient at bottom */}
            <div
              className={`absolute bottom-0 left-0 right-0 h-3 bg-linear-to-r ${card.gradientClass} rounded-b-3xl`}
            />
          </div>
        );
      })}
    </div>
  );
};

export default SummaryCards;
