import { useState } from "react";
import {
  MoreHorizontal,
  Wallet,
  Smartphone,
  Landmark,
  Pencil,
  Trash2,
} from "lucide-react";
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
  onEdit?: (wallet: WalletItem) => void;
  onDelete?: (wallet: WalletItem) => void;
}

const WalletCard = ({
  wallet,
  onMoreClick,
  onEdit,
  onDelete,
}: WalletCardProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const visual = getWalletVisual(wallet.name);
  const Icon = visual.icon;

  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
    onMoreClick?.(wallet);
  };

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

      <div className="relative">
        <button
          type="button"
          aria-label="More options"
          onClick={handleToggleMenu}
          className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer transition-colors"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>

        {isMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsMenuOpen(false)}
            />
            <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  onEdit?.(wallet);
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-gray-400" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDelete?.(wallet);
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-danger" />
                <span>Hapus</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WalletCard;
