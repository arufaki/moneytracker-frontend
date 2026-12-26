import { useState } from "react";
import type { CategoryBreakdown } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import type { TranslationKey } from "../../../i18n/dictionary";
import { getCategoryConfig } from "../../../constants/categoryConfig";
import FilterMenu from "../../Molecules/FilterMenu";

const PERIOD_KEYS: TranslationKey[] = ["period.thisMonth", "period.lastMonth", "period.last3Months"];

interface BudgetStatusProps {
  categories: CategoryBreakdown[];
}

const BudgetStatus = ({ categories }: BudgetStatusProps) => {
  const { t, formatMoney } = useDisplaySettings();
  const [period, setPeriod] = useState<TranslationKey>(PERIOD_KEYS[0]);

  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between h-full">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-bold font-heading text-gray-900">
          {t("budget.title")}
        </h3>
        <FilterMenu
          options={PERIOD_KEYS.map((key) => t(key))}
          value={t(period)}
          onChange={(label) => {
            const key = PERIOD_KEYS.find((item) => t(item) === label);
            if (key) setPeriod(key);
          }}
          label={t("budget.pickPeriod")}
          buttonLabel={<span>{t(period)}</span>}
        />
      </div>

      {/* List of Category Budgets */}
      <div className="space-y-4 flex-1 flex flex-col justify-center">
        {categories.map((cat, idx) => {
          const config = getCategoryConfig(cat.category_name, idx);
          const IconComponent = config.icon;
          const isOver =
            cat.is_over_budget ||
            (cat.budget_limit > 0 && cat.total > cat.budget_limit);
          const progressPercent =
            cat.budget_limit > 0
              ? Math.round((cat.total / cat.budget_limit) * 100)
              : Math.round(cat.percentage);

          return (
            <div key={cat.category_name} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                {/* Left: Icon + Category Name + Limit */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl ${config.bg} ${config.text} flex items-center justify-center shrink-0`}
                  >
                    <IconComponent className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
                    <span className="font-semibold text-gray-900 truncate">
                      {cat.category_name}
                    </span>
                    {cat.budget_limit > 0 && (
                      <span
                        className={
                          isOver ? "text-rose-400 font-medium whitespace-nowrap" : "text-gray-400 whitespace-nowrap"
                        }
                      >
                        / {formatMoney(cat.budget_limit)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Badge / Percentage */}
                <div className="flex items-center gap-2">
                  {isOver && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100/80 text-danger text-[11px] font-semibold">
                      {t("budget.over")}
                    </span>
                  )}
                  <span
                    className={`text-xs font-bold ${
                      isOver ? "text-danger" : "text-secondary"
                    }`}
                  >
                    {progressPercent}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div
                className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, progressPercent)}
                aria-label={t("budget.aria", { name: cat.category_name, percent: String(progressPercent) })}
              >
                <div
                  className={`h-full w-full origin-left rounded-full transition-transform duration-500 ease-out motion-reduce:transition-none ${
                    isOver ? "bg-danger" : "bg-secondary"
                  }`}
                  style={{
                    // Minimal 5% agar progress bar tetap terlihat
                    // secara visual meskipun bernilai 0%. scaleX
                    // (transform) supaya tidak memicu layout.
                    transform: `scaleX(${Math.min(100, Math.max(5, progressPercent)) / 100})`,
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
