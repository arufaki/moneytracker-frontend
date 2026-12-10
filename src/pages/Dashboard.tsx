import { useState } from "react";
import { CalendarDays } from "lucide-react";
import SummaryCards from "../components/Organisms/SummaryCards";
import CategoryChart from "../components/Organisms/CategoryChart";
import BudgetStatus from "../components/Organisms/BudgetStatus";
import WalletOverview from "../components/Organisms/WalletOverview";
import FilterMenu from "../components/Molecules/FilterMenu";
import { dummySummary, dummyWallets } from "../data/dummyDashboard";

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

const Dashboard = () => {
    const [selectedMonth, setSelectedMonth] = useState(dummySummary.month);
    const monthLabel = `${MONTHS_ID[selectedMonth - 1]} ${dummySummary.year}`;
    const monthOptions = MONTHS_ID.map((month) => `${month} ${dummySummary.year}`);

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
                        options={monthOptions}
                        value={monthLabel}
                        onChange={(option) => {
                            const index = monthOptions.indexOf(option);
                            if (index >= 0) setSelectedMonth(index + 1);
                        }}
                        label="Pilih bulan"
                        buttonLabel={
                            <>
                                <CalendarDays className="w-4 h-4 text-gray-500" aria-hidden="true" />
                                <span>{monthLabel}</span>
                            </>
                        }
                        buttonClassName="flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    />
                </div>
            </div>

            {/* 1. Summary Cards (Income, Expense, Net Balance) */}
            <SummaryCards data={dummySummary} />

            {/* 2. Charts & Budget Section (2 Columns Grid) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <CategoryChart
                    categories={dummySummary.breakdown}
                    totalExpense={dummySummary.expense}
                    growthPercent={dummySummary.expense_growth_percentage}
                />
                <BudgetStatus categories={dummySummary.breakdown} />
            </div>

            {/* 3. Wallet Overview Section */}
            <WalletOverview wallets={dummyWallets.data} />
        </div>
    );
};

export default Dashboard;
