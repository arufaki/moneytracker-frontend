import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import type { TooltipItem } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import type { CategoryBreakdown } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import type { TranslationKey } from "../../../i18n/dictionary";
import { getCategoryConfig } from "../../../constants/categoryConfig";
import FilterMenu from "../../Molecules/FilterMenu";

const PERIOD_KEYS: TranslationKey[] = ["period.thisMonth", "period.lastMonth", "period.last3Months"];

ChartJS.register(ArcElement, Tooltip, Legend);

interface CategoryChartProps {
  categories: CategoryBreakdown[];
  totalExpense: number;
  growthPercent?: number;
}

const CategoryChart = ({
  categories,
  totalExpense,
  growthPercent,
}: CategoryChartProps) => {
  const { t, formatMoney, locale } = useDisplaySettings();
  const [period, setPeriod] = useState<TranslationKey>(PERIOD_KEYS[0]);
  const chartData = useMemo(
    () => ({
      labels: categories.map((cat) => cat.category_name),
      datasets: [
        {
          data: categories.map((cat) => cat.total),
          backgroundColor: categories.map((cat, idx) =>
            getCategoryConfig(cat.category_name, idx).color
          ),
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    [categories]
  );

  const chartOptions = useMemo(
    () => ({
      cutout: "78%",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context: TooltipItem<"doughnut">) => {
              const val = (context.raw as number) || 0;
              return ` ${formatMoney(val)}`;
            },
          },
        },
      },
      responsive: true,
      maintainAspectRatio: false,
    }),
    [formatMoney]
  );

  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between h-full">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-bold font-heading text-gray-900">
          {t("chart.title")}
        </h3>
        <FilterMenu
          options={PERIOD_KEYS.map((key) => t(key))}
          value={t(period)}
          onChange={(label) => {
            const key = PERIOD_KEYS.find((item) => t(item) === label);
            if (key) setPeriod(key);
          }}
          label={t("chart.pickPeriod")}
          buttonLabel={<span>{t(period)}</span>}
        />
      </div>

      {/* Content Body: Chart + Legend */}
      <div className="flex flex-col 2xl:flex-row items-center gap-6 flex-1">
        {/* Doughnut Chart with Center Info */}
        <div className="relative aspect-square w-48 max-w-full shrink-0 flex items-center justify-center">
          <Doughnut data={chartData} options={chartOptions} />

          {/* Center Overlay Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-2">
            <span className="text-sm sm:text-base font-bold font-heading text-gray-900 leading-tight">
              {formatMoney(totalExpense)}
            </span>
            <span className="text-[11px] font-medium text-gray-400 mt-0.5">
              {t("chart.totalExpense")}
            </span>
            {growthPercent !== undefined && (
              <span className="mt-1 px-2 py-0.5 rounded-full bg-rose-50 text-danger text-[11px] font-semibold inline-flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" /> +{growthPercent}%
              </span>
            )}
          </div>
        </div>

        {/* Categories Legend List */}
        <div className="w-full flex-1 space-y-3">
          {categories.map((cat, idx) => {
            const config = getCategoryConfig(cat.category_name, idx);
            return (
              <div
                key={cat.category_name}
                className="flex items-center justify-between text-xs sm:text-sm font-medium"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: config.color }}
                  />
                  <span className="text-gray-700 truncate">
                    {cat.category_name}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-right shrink-0">
                  <span className="text-gray-600 font-medium">
                    {formatMoney(cat.total)}
                  </span>
                  <span className="text-gray-400 text-xs min-w-12.5 text-right">
                    {cat.percentage.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryChart;
