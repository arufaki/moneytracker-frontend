import { useEffect, useState } from "react";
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
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const visual = getWalletVisual(wallet.name);
  const Icon = visual.icon;

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        setIsConfirmingDelete(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsConfirmingDelete(false);
  };

  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
    setIsConfirmingDelete(false);
    onMoreClick?.(wallet);
  };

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

      <div className="relative shrink-0">
        <button
          type="button"
          aria-label={`Opsi wallet ${wallet.name}`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          onClick={handleToggleMenu}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:text-gray-600 hover:bg-slate-100 cursor-pointer transition-colors"
        >
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
        </button>

        {isMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={closeMenu}
            />
            <div role="menu" className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20">
              {isConfirmingDelete ? (
                <>
                  <p className="px-3.5 py-2 text-xs font-medium text-gray-700">
                    Hapus wallet {wallet.name}?
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeMenu();
                      onDelete?.(wallet);
                    }}
                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
                    <span>Ya, hapus</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setIsConfirmingDelete(false)}
                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                  >
                    <span>Batal</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeMenu();
                      onEdit?.(wallet);
                    }}
                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setIsConfirmingDelete(true)}
                    className="w-full flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-danger hover:bg-rose-50 transition-colors text-left cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WalletCard;
