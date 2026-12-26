import { Wallet } from "lucide-react";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface WalletsSummaryProps {
  totalBalance: number;
  walletCount: number;
}

const WalletsSummary = ({ totalBalance, walletCount }: WalletsSummaryProps) => {
  const { t, formatMoney } = useDisplaySettings();
  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80">
      <div className="flex items-start sm:items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#F0ECFC] flex items-center justify-center text-primary shrink-0">
          <Wallet className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="text-xs font-medium text-gray-500 block">{t("wallets.totalBalance")}</span>
          <div className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
            {formatMoney(totalBalance)}
          </div>
          <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-gray-500">
            {t("wallets.count", { count: String(walletCount) })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default WalletsSummary;
