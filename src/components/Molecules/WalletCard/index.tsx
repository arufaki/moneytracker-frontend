import { MoreHorizontal, Wallet, Smartphone, Landmark } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WalletItem } from "../../../data/dummyDashboard";
import { formatRupiah } from "../../../utils/format";

interface WalletVisual {
  icon: LucideIcon;
  bg: string;
  color: string;
}

const WALLET_VISUAL_MAP: Record<string, WalletVisual> = {
  cash: { icon: Wallet, bg: "bg-[#F0ECFC]", color: "text-[#8A6BE0]" },
  gopay: { icon: Smartphone, bg: "bg-[#E1F7FC]", color: "text-[#00AED6]" },
  bca: { icon: Landmark, bg: "bg-[#FDECEF]", color: "text-[#F55172]" },
  dana: { icon: Wallet, bg: "bg-[#EBEBFD]", color: "text-[#5C67F6]" },
};

const getWalletVisual = (name: string): WalletVisual => {
  return (
    WALLET_VISUAL_MAP[name.toLowerCase().trim()] || {
      icon: Wallet,
      bg: "bg-[#F0ECFC]",
      color: "text-[#8A6BE0]",
    }
  );
};

interface WalletCardProps {
  wallet: WalletItem;
  onMoreClick?: (wallet: WalletItem) => void;
}

const WalletCard = ({ wallet, onMoreClick }: WalletCardProps) => {
  const visual = getWalletVisual(wallet.name);
  const Icon = visual.icon;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100/80 flex items-start justify-between transition-shadow hover:shadow-md">
      <div className="flex items-start gap-4">
        <div
          className={`w-12 h-12 rounded-full ${visual.bg} ${visual.color} flex items-center justify-center shrink-0`}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-sm font-bold font-heading text-gray-900">
            {wallet.name}
          </h3>
          <div className="text-xl sm:text-2xl font-bold font-heading text-gray-900 mt-1">
            {formatRupiah(wallet.balance)}
          </div>
          <span className="text-xs text-gray-400 block mt-1">
            Saldo tersedia
          </span>
        </div>
      </div>

      <button
        type="button"
        aria-label="More options"
        onClick={() => onMoreClick?.(wallet)}
        className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer transition-colors"
      >
        <MoreHorizontal className="w-5 h-5" />
      </button>
    </div>
  );
};

export default WalletCard;
