import { CalendarDays, ChevronDown } from "lucide-react";
import SummaryCards from "../components/Organisms/SummaryCards";
import CategoryChart from "../components/Organisms/CategoryChart";
import BudgetStatus from "../components/Organisms/BudgetStatus";
import WalletOverview from "../components/Organisms/WalletOverview";
import { dummySummary, dummyWallets } from "../data/dummyDashboard";

const Dashboard = () => {
  return (
    <div className="space-y-6 pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-gray-400 tracking-wide uppercase">
            Primary
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
            Dashboard
          </h1>
          <p className="text-xs sm:text-sm font-sans text-gray-500 mt-0.5">
            Kelola keuanganmu dengan mudah menggunakan AI
          </p>
        </div>

        {/* Date / Month Picker Dropdown */}
        <div className="self-start sm:self-auto">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 shadow-sm text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <CalendarDays className="w-4 h-4 text-gray-500" />
            <span>April 2026</span>
            <ChevronDown className="w-4 h-4 text-gray-400 ml-1" />
          </button>
        </div>
      </div>

      {/* 1. Summary Cards (Income, Expense, Net Balance) */}
      <SummaryCards data={dummySummary} />

      {/* 2. Charts & Budget Section (2 Columns Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart
          categories={dummySummary.breakdown}
          totalExpense={dummySummary.expense}
        />
        <BudgetStatus categories={dummySummary.breakdown} />
      </div>

      {/* 3. Wallet Overview Section */}
      <WalletOverview wallets={dummyWallets.data} />
    </div>
  );
};

export default Dashboard;
