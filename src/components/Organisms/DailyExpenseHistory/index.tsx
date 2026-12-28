import { useEffect, useState } from "react";
import { useApi } from "../../../hooks/useApi";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import { queryCache } from "../../../lib/api/queryCache";
import { transactionsApi } from "../../../lib/api/services";
import type {
    DailyExpense,
    TransactionHistoryItem,
} from "../../../lib/api/types";
import { formatDayLabel, transactionTitle } from "../../../utils/transaction";

interface DailyExpenseHistoryProps {
    /** 14 hari pengeluaran riil dari summary, terlama dulu. */
    daily: DailyExpense[];
}

interface DayDetail {
    date: string;
    items: TransactionHistoryItem[];
}

/**
 * Histori pengeluaran harian di Dashboard: grafik batang 14 hari yang
 * bisa diklik (transfer antar dompet sudah dikecualikan backend).
 * Batang terpilih menampilkan detail hari itu di kartu yang sama:
 * tanggal, total, dan daftar transaksinya. Detail per tanggal
 * di-cache dan ikut refresh setelah catat/batal/ralat transaksi.
 */
const DailyExpenseHistory = ({ daily }: DailyExpenseHistoryProps) => {
    const { t, formatMoney, locale } = useDisplaySettings();
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    // Default hari terakhir jendela (hari ini, atau akhir bulan lampau).
    // Bila bulan diganti dan tanggal terpilih keluar jendela, ikut
    // kembali ke hari terakhir jendela baru.
    const selected =
        daily.find((day) => day.date === selectedDate) ??
        daily[daily.length - 1];
    const date = selected?.date ?? "";

    const {
        data: detail,
        error: detailError,
        execute: refetchDetail,
    } = useApi<DayDetail>(
        async () => {
            // Tanpa signal: promise cache dipakai bersama, abort dari
            // satu pemanggil tidak boleh membatalkan pemanggil lain.
            const result = await queryCache.get(
                `transactions:daily:${date}`,
                () => transactionsApi.dailyExpenses(date),
            );
            return { date, items: result.data };
        },
        { refreshKeys: ["transactions"] },
    );

    useEffect(() => {
        if (date !== "") refetchDetail();
    }, [date, refetchDetail]);

    if (daily.length === 0 || selected === undefined) return null;

    const max = Math.max(...daily.map((day) => day.total));
    const dayLabel = (value: string) =>
        formatDayLabel(value, locale, t("common.today"), t("common.yesterday"));
    const detailReady = detail !== null && detail.date === date;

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

            <div className="mt-4 flex h-32 gap-1 sm:gap-1.5" role="group" aria-label={t("dashboard.dailyTitle")}>
                {daily.map((day) => {
                    const isSelected = day.date === date;
                    return (
                        <button
                            key={day.date}
                            type="button"
                            aria-pressed={isSelected}
                            aria-label={`${dayLabel(day.date)}: ${formatMoney(day.total)}`}
                            onClick={() => setSelectedDate(day.date)}
                            className="group flex min-w-0 flex-1 cursor-pointer flex-col items-stretch justify-end rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            <span className="flex flex-1 items-end">
                                <span
                                    className={`w-full rounded-t-md transition-[height,background-color] duration-300 motion-reduce:transition-none ${
                                        isSelected
                                            ? "bg-primary"
                                            : "bg-primary/30 group-hover:bg-primary/50"
                                    }`}
                                    style={{
                                        height:
                                            max > 0
                                                ? `${Math.max(isSelected ? 7 : 3, (day.total / max) * 100)}%`
                                                : isSelected
                                                  ? "7%"
                                                  : "3%",
                                    }}
                                />
                            </span>
                            <span
                                className={`mt-1.5 text-center text-[10px] ${
                                    isSelected
                                        ? "font-bold text-primary"
                                        : "text-slate-400"
                                }`}
                            >
                                {Number(day.date.slice(8, 10))}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-gray-900">
                        {dayLabel(date)}
                    </h4>
                    <span
                        className={`font-heading text-sm font-bold whitespace-nowrap ${
                            selected.total > 0 ? "text-danger" : "text-slate-400"
                        }`}
                    >
                        {selected.total > 0
                            ? `-${formatMoney(selected.total)}`
                            : formatMoney(0)}
                    </span>
                </div>

                {detailError !== null && !detailReady ? (
                    <div className="mt-2 flex items-center justify-between gap-3 text-sm text-slate-500">
                        <span>{detailError}</span>
                        <button
                            type="button"
                            onClick={refetchDetail}
                            className="min-h-11 shrink-0 cursor-pointer rounded-lg px-3 font-medium text-primary hover:bg-primary/10"
                        >
                            {t("common.retry")}
                        </button>
                    </div>
                ) : !detailReady ? (
                    <div
                        role="status"
                        aria-busy="true"
                        aria-label={t("dashboard.loading")}
                        className="mt-2 space-y-2"
                    >
                        <div className="h-5 motion-safe:animate-pulse rounded bg-slate-100" />
                        <div className="h-5 w-2/3 motion-safe:animate-pulse rounded bg-slate-100" />
                    </div>
                ) : detail.items.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                        {t("dashboard.dailyDayEmpty")}
                    </p>
                ) : (
                    <ul className="mt-1 max-h-64 divide-y divide-slate-100 overflow-y-auto">
                        {detail.items.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-3 py-2 text-sm"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate text-slate-700">
                                        {transactionTitle(item)}
                                    </span>
                                    <span className="block truncate text-xs text-slate-400">
                                        {item.category_name} · {item.wallet_name}
                                    </span>
                                </span>
                                <span className="font-heading font-bold whitespace-nowrap text-danger">
                                    -{formatMoney(item.amount)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};

export default DailyExpenseHistory;
