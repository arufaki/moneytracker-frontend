import {
  Wallet,
  Smartphone,
  Landmark,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WalletItem } from "../../../data/dummyDashboard";
import { formatRupiah } from "../../../utils/format";
import CardMenu from "../CardMenu";
import { useCardMenu } from "../../../hooks/useCardMenu";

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
  onEdit?: (wallet: WalletItem) => void;
  onDelete?: (wallet: WalletItem) => void;
}

const WalletCard = ({
  wallet,
  onMoreClick,
  onEdit,
  onDelete,
}: WalletCardProps) => {
  const menu = useCardMenu(wallet, onMoreClick);
  const visual = getWalletVisual(wallet.name);
  const Icon = visual.icon;

  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex items-start justify-between gap-2 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-4 min-w-0">
        <div
          className={`w-12 h-12 rounded-full ${visual.bg} ${visual.color} flex items-center justify-center shrink-0`}
        >
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold font-heading text-gray-900 truncate">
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

      <CardMenu
        menuLabel={`Opsi wallet ${wallet.name}`}
        deleteConfirmText={`Hapus wallet ${wallet.name}?`}
        menu={menu}
        onEdit={() => onEdit?.(wallet)}
        onDelete={() => onDelete?.(wallet)}
      />
    </div>
  );
};

export default WalletCard;
