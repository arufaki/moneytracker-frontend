import { Plus, Wallet, Smartphone, CreditCard, Banknote } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Wallet as ApiWallet } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface WalletOverviewProps {
    wallets: ApiWallet[];
}

interface WalletConfig {
    icon: LucideIcon;
    bg: string;
}

const WALLET_ICON_MAP: Record<string, WalletConfig> = {
    cash: { icon: Wallet, bg: "bg-[#8A6BE0]" },
    gopay: { icon: Smartphone, bg: "bg-[#00AED6]" },
    bca: { icon: CreditCard, bg: "bg-[#F55172]" },
    dana: { icon: Banknote, bg: "bg-indigo-500" },
};

const WalletOverview = ({ wallets }: WalletOverviewProps) => {
    const navigate = useNavigate();
    const { t, formatMoney } = useDisplaySettings();

    const getWalletConfig = (name: string): WalletConfig => {
        const key = name.toLowerCase().trim();
        return WALLET_ICON_MAP[key] || { icon: Banknote, bg: "bg-[#8A6BE0]" };
    };

    return (
        <div className="space-y-4 bg-white px-4 py-4 sm:px-6 rounded-xl">
            {/* Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold font-heading text-gray-900">{t("wallets.overview")}</h3>
                <button
                    onClick={() => navigate("/wallets")}
                    className="flex min-h-11 items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-primary/80 transition-colors cursor-pointer"
                >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{t("wallets.add")}</span>
                </button>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {wallets.map((wallet) => {
                    const config = getWalletConfig(wallet.name);
                    const IconComponent = config.icon;

                    return (
                        <div
                            key={wallet.id}
                            role="button"
                            tabIndex={0}
                            aria-label={t("wallets.view", { name: wallet.name })}
                            onClick={() => navigate("/wallets")}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    navigate("/wallets");
                                }
                            }}
                            className="bg-white cursor-pointer rounded-xl p-5 shadow-sm border border-slate-100/80 flex flex-col justify-between min-h-32.5 min-w-0 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary"
                        >
                            {/* Top Row: Icon */}
                            <div className="flex items-start justify-between">
                                <div className={`w-10 h-10 rounded-xl ${config.bg} text-white flex items-center justify-center shrink-0 shadow-sm`}>
                                    <IconComponent className="w-5 h-5" aria-hidden="true" />
                                </div>
                            </div>

                            {/* Bottom Info */}
                            <div className="mt-4">
                                <span className="text-xs font-semibold text-gray-500 block mb-0.5">{wallet.name}</span>
                                <div className="text-lg sm:text-xl font-bold font-heading text-gray-900">{formatMoney(wallet.balance)}</div>
                                <span className="text-[11px] font-medium text-gray-400 block mt-0.5">{t("wallets.available")}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default WalletOverview;
