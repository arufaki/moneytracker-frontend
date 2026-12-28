import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Receipt, TriangleAlert } from "lucide-react";
import SummaryCards from "../components/Organisms/SummaryCards";
import DailyExpenseHistory from "../components/Organisms/DailyExpenseHistory";
import CategoryChart from "../components/Organisms/CategoryChart";
import BudgetStatus from "../components/Organisms/BudgetStatus";
import WalletOverview from "../components/Organisms/WalletOverview";
import FilterMenu from "../components/Molecules/FilterMenu";
import EmptyState from "../components/Molecules/EmptyState";
import { useApi } from "../hooks/useApi";
import { summaryApi, walletsApi } from "../lib/api/services";
import { queryCache } from "../lib/api/queryCache";
import type { MonthlySummary, Wallet } from "../lib/api/types";
import { useDisplaySettings } from "../hooks/useDisplaySettings";

function monthLabel(month: number, year: number, locale: string): string {
    return new Date(year, month - 1, 1).toLocaleDateString(locale, {
        month: "long",
        year: "numeric",
    });
}

interface MonthOption {
    month: number;
    year: number;
    label: string;
}

/**
 * Bulan yang bisa dipilih: dari bulan transaksi pertama user
 * (`first_transaction_month`, "YYYY-MM") sampai bulan berjalan,
 * inklusif, terbaru di atas supaya bulan terpilih dekat jempol dan
 * langsung terlihat. Tanpa masa depan dan tanpa bulan sebelum ada
 * data. Null, tidak valid, atau summary belum termuat/gagal hanya
 * menyisakan bulan berjalan, bukan 12 bulan kalender.
 */
function buildMonthOptions(
    firstTransactionMonth: string | null | undefined,
    locale: string,
): MonthOption[] {
    const now = new Date();
    const currentIndex = now.getFullYear() * 12 + now.getMonth();
    let firstIndex = currentIndex;
    const match =
        typeof firstTransactionMonth === "string"
            ? /^(\d{4})-(\d{2})$/.exec(firstTransactionMonth)
            : null;
    if (match !== null) {
        const firstMonth = Number(match[2]);
        if (firstMonth >= 1 && firstMonth <= 12) {
            firstIndex = Math.min(
                Number(match[1]) * 12 + (firstMonth - 1),
                currentIndex,
            );
        }
    }
    const options: MonthOption[] = [];
    for (let index = currentIndex; index >= firstIndex; index--) {
        const year = Math.floor(index / 12);
        const month = (index % 12) + 1;
        options.push({ month, year, label: monthLabel(month, year, locale) });
    }
    return options;
}

/**
 * Dashboard dari API (`GET /api/summary?month=&year=` + `GET /api/wallets`),
 * bukan lagi dummy lokal. Ganti bulan di picker → summary bulan itu
 * di-fetch ulang; data bulan lama tetap tampil sampai data baru datang.
 */
const Dashboard = () => {
    const { t, locale } = useDisplaySettings();
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());
    const selectedLabel = monthLabel(selectedMonth, selectedYear, locale);

    const {
        data: summary,
        isLoading: summaryLoading,
        error: summaryError,
        execute: refetchSummary,
    } = useApi<MonthlySummary>(
        () =>
            queryCache.get(
                `summary:${selectedYear}:${selectedMonth}`,
                () => summaryApi.get(selectedMonth, selectedYear),
            ),
        { refreshKeys: ["summary"] },
    );

    // Daftar bulan mengikuti bulan transaksi pertama dari summary.
    // Selama summary belum termuat (atau gagal), hanya bulan berjalan.
    const monthOptions = useMemo(
        () => buildMonthOptions(summary?.first_transaction_month, locale),
        [summary?.first_transaction_month, locale],
    );

    // Tiap ganti bulan, fetch ulang summary bulan itu. `execute` stabil
    // dan fetcher selalu dibaca lewat ref (lihat useApi), jadi closure
    // bulan terbaru dipakai. Fetch awal jalan sendiri via `immediate`.
    useEffect(() => {
        refetchSummary();
    }, [selectedMonth, selectedYear, refetchSummary]);

    // Error wallet sengaja tidak ditampilkan: overview wallet hanya
    // pelengkap di Dashboard (halaman Wallets yang menampilkan errornya).
    const { data: wallets, isLoading: walletsLoading } = useApi<Wallet[]>(
        () => queryCache.get("wallets:list", () => walletsApi.list()),
        { refreshKeys: ["wallets"] },
    );

    const handleMonthChange = (label: string) => {
        const option = monthOptions.find((item) => item.label === label);
        if (option === undefined) return;
        setSelectedMonth(option.month);
        setSelectedYear(option.year);
    };

    const hasExpenseData = summary !== null && summary.breakdown.length > 0;

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
                        {t("dashboard.title")}
                    </h1>
                    <p className="text-xs sm:text-sm font-sans text-gray-500 mt-0.5">
                        {t("dashboard.subtitle")}
                    </p>
                </div>

                {/* Date / Month Picker Dropdown */}
                <div className="self-start sm:self-auto">
                    <FilterMenu
                        options={monthOptions.map((option) => option.label)}
                        value={selectedLabel}
                        onChange={handleMonthChange}
                        label={t("dashboard.pickMonth")}
                        buttonLabel={
                            <>
                                <CalendarDays className="w-4 h-4 text-gray-500" aria-hidden="true" />
                                <span>{selectedLabel}</span>
                            </>
                        }
                        buttonClassName="flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    />
                </div>
            </div>

            {summaryLoading && summary === null ? (
                <div
                    role="status"
                    aria-busy="true"
                    aria-label={t("dashboard.loading")}
                    className="space-y-4 sm:space-y-6"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                        <div className="h-35 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                        <div className="h-35 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                        <div className="h-35 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        <div className="h-80 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                        <div className="h-80 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                    </div>
                </div>
            ) : summaryError !== null && summary === null ? (
                <EmptyState
                    icon={<TriangleAlert className="h-6 w-6" aria-hidden="true" />}
                    tone="muted"
                    title={t("dashboard.loadFailed")}
                    subtitle={summaryError}
                    action={{
                        label: t("common.retry"),
                        onClick: refetchSummary,
                        variant: "secondary",
                    }}
                />
            ) : summary !== null ? (
                <>
                    {/* 1. Summary Cards (Income, Expense, Net Balance) */}
                    <SummaryCards data={summary} />

                    {/* 1b. Histori pengeluaran harian 14 hari */}
                    <DailyExpenseHistory daily={summary.daily_expenses ?? []} />

                    {/* 2. Charts & Budget Section (2 Columns Grid) */}
                    {hasExpenseData ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                            <CategoryChart
                                categories={summary.breakdown}
                                totalExpense={summary.expense}
                            />
                            <BudgetStatus categories={summary.breakdown} />
                        </div>
                    ) : (
                        <EmptyState
                            icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
                            tone="primary"
                            title={
                                summary.income === 0 && summary.expense === 0
                                    ? t("dashboard.emptyTransactions", { month: selectedLabel })
                                    : t("dashboard.emptyExpenses", { month: selectedLabel })
                            }
                            subtitle={t("dashboard.emptySubtitle")}
                        />
                    )}

                    {/* 3. Wallet Overview Section */}
                    {wallets !== null ? (
                        <WalletOverview wallets={wallets} />
                    ) : walletsLoading ? (
                        <div
                            role="status"
                            aria-label={t("dashboard.loadingWallets")}
                            className="h-32 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white"
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

export default Dashboard;
