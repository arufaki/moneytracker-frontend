import { Wallet, Smartphone, Landmark } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Wallet as ApiWallet } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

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
    wallet: ApiWallet;
    onSelect?: (wallet: ApiWallet) => void;
}

/**
 * Kartu wallet: klik untuk melihat detail (`GET /api/wallets/:id`).
 * Menu Edit/Hapus dihapus, backend tidak punya endpoint ubah/hapus
 * wallet, jadi tidak ada lagi aksi yang seolah-olah tersimpan.
 */
const WalletCard = ({ wallet, onSelect }: WalletCardProps) => {
    const { t, formatMoney } = useDisplaySettings();
    const visual = getWalletVisual(wallet.name);
    const Icon = visual.icon;

    return (
        <button
            type="button"
            onClick={() => onSelect?.(wallet)}
            aria-label={t("wallets.detailView", { name: wallet.name })}
            className="w-full bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100/80 flex items-start justify-between gap-2 transition-shadow hover:shadow-md cursor-pointer text-left"
        >
            <div className="flex items-start gap-4 min-w-0">
                <div
                    className={`w-12 h-12 rounded-full ${visual.bg} ${visual.color} flex items-center justify-center shrink-0`}
                >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <span className="block text-sm font-bold font-heading text-gray-900 truncate">
                        {wallet.name}
                    </span>
                    <span className="block text-xl sm:text-2xl font-bold font-heading text-gray-900 mt-1">
                        {formatMoney(wallet.balance)}
                    </span>
                    <span className="text-xs text-gray-400 block mt-1">
                        {t("wallets.available")}
                    </span>
                </div>
            </div>
        </button>
    );
};

export default WalletCard;
