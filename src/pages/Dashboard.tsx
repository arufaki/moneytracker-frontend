import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Receipt, TriangleAlert } from "lucide-react";
import SummaryCards from "../components/Organisms/SummaryCards";
import CategoryChart from "../components/Organisms/CategoryChart";
import BudgetStatus from "../components/Organisms/BudgetStatus";
import WalletOverview from "../components/Organisms/WalletOverview";
import FilterMenu from "../components/Molecules/FilterMenu";
import EmptyState from "../components/Molecules/EmptyState";
import { useApi } from "../hooks/useApi";
import { summaryApi, walletsApi } from "../lib/api/services";
import { queryCache } from "../lib/api/queryCache";
import type { MonthlySummary, Wallet } from "../lib/api/types";

const MONTHS_ID = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];

interface MonthOption {
    month: number;
    year: number;
    label: string;
}

/** 12 bulan terakhir sampai bulan berjalan, label "Desember 2026". */
function buildMonthOptions(): MonthOption[] {
    const now = new Date();
    const options: MonthOption[] = [];
    for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        options.push({ month, year, label: `${MONTHS_ID[month - 1]} ${year}` });
    }
    return options;
}

/**
 * Dashboard dari API (`GET /api/summary?month=&year=` + `GET /api/wallets`),
 * bukan lagi dummy lokal. Ganti bulan di picker → summary bulan itu
 * di-fetch ulang; data bulan lama tetap tampil sampai data baru datang.
 */
const Dashboard = () => {
    const monthOptions = useMemo(() => buildMonthOptions(), []);
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());
    const selectedLabel = `${MONTHS_ID[selectedMonth - 1]} ${selectedYear}`;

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
                        Dashboard
                    </h1>
                    <p className="text-xs sm:text-sm font-sans text-gray-500 mt-0.5">
                        Kelola keuanganmu dengan mudah menggunakan AI
                    </p>
                </div>

                {/* Date / Month Picker Dropdown */}
                <div className="self-start sm:self-auto">
                    <FilterMenu
                        options={monthOptions.map((option) => option.label)}
                        value={selectedLabel}
                        onChange={handleMonthChange}
                        label="Pilih bulan"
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
                    aria-label="Memuat dashboard"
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
                    title="Gagal memuat dashboard"
                    subtitle={summaryError}
                    action={{
                        label: "Coba Lagi",
                        onClick: refetchSummary,
                        variant: "secondary",
                    }}
                />
            ) : summary !== null ? (
                <>
                    {/* 1. Summary Cards (Income, Expense, Net Balance) */}
                    <SummaryCards data={summary} />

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
                                    ? `Belum ada transaksi di ${selectedLabel}`
                                    : `Belum ada pengeluaran di ${selectedLabel}`
                            }
                            subtitle="Catat pemasukan atau pengeluaran lewat Chat AI, ringkasannya muncul di sini."
                        />
                    )}

                    {/* 3. Wallet Overview Section */}
                    {wallets !== null ? (
                        <WalletOverview wallets={wallets} />
                    ) : walletsLoading ? (
                        <div
                            role="status"
                            aria-label="Memuat wallet"
                            className="h-32 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white"
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

export default Dashboard;
