import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import type { DailyExpense } from "../../../lib/api/types";
import { formatDayLabel } from "../../../utils/transaction";

interface DailyExpenseHistoryProps {
    /** 14 hari pengeluaran riil dari summary, terlama dulu. */
    daily: DailyExpense[];
}

/**
 * Histori pengeluaran harian di Dashboard: grafik batang 14 hari
 * (transfer antar dompet sudah dikecualikan backend) dan daftar
 * 7 hari terakhir dengan total per hari, hari kosong tampil 0.
 * Batang hanya visual; angka pastinya ada di daftar, jadi grafik
 * disembunyikan dari pembaca layar.
 */
const DailyExpenseHistory = ({ daily }: DailyExpenseHistoryProps) => {
    const { t, formatMoney, locale } = useDisplaySettings();
    if (daily.length === 0) return null;

    const max = Math.max(...daily.map((day) => day.total));
    const recent = [...daily].slice(-7).reverse();
    const dayLabel = (date: string, short = false) =>
        formatDayLabel(date, locale, t("common.today"), t("common.yesterday"), short);

    return (
        <section
            aria-label={t("dashboard.dailyTitle")}
            className="rounded-xl border border-slate-100/80 bg-white p-4 shadow-sm sm:p-6"
        >
            <h3 className="font-heading text-base font-bold text-gray-900 sm:text-lg">
                {t("dashboard.dailyTitle")}
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
                {t("dashboard.dailySubtitle")}
            </p>

            <div aria-hidden="true" className="mt-4">
                <div className="flex h-28 items-end gap-1 sm:gap-1.5">
                    {daily.map((day, index) => (
                        <div
                            key={day.date}
                            title={`${dayLabel(day.date)}: ${formatMoney(day.total)}`}
                            className={`min-w-0 flex-1 rounded-t-md transition-[height] duration-300 motion-reduce:transition-none ${
                                index === daily.length - 1
                                    ? "bg-primary"
                                    : "bg-primary/30"
                            }`}
                            style={{
                                height:
                                    max > 0
                                        ? `${Math.max(3, (day.total / max) * 100)}%`
                                        : "3%",
                            }}
                        />
                    ))}
                </div>
                <div className="mt-1.5 flex gap-1 sm:gap-1.5">
                    {daily.map((day) => (
                        <span
                            key={day.date}
                            className="min-w-0 flex-1 text-center text-[10px] text-slate-400"
                        >
                            {Number(day.date.slice(8, 10))}
                        </span>
                    ))}
                </div>
            </div>

            {max === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                    {t("dashboard.dailyEmpty")}
                </p>
            ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                    {recent.map((day) => (
                        <li
                            key={day.date}
                            className="flex items-center justify-between gap-3 py-2 text-sm"
                        >
                            <span className="text-slate-600">
                                {dayLabel(day.date, true)}
                            </span>
                            <span
                                className={`font-heading font-bold whitespace-nowrap ${
                                    day.total > 0
                                        ? "text-danger"
                                        : "text-slate-400"
                                }`}
                            >
                                {day.total > 0
                                    ? `-${formatMoney(day.total)}`
                                    : formatMoney(0)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};

export default DailyExpenseHistory;
