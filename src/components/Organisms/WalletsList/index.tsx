import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import type { WalletItem } from "../../../data/dummyDashboard";
import WalletCard from "../../Molecules/WalletCard";

interface WalletsListProps {
  wallets: WalletItem[];
  onMoreClick?: (wallet: WalletItem) => void;
  onEdit?: (wallet: WalletItem) => void;
  onDelete?: (wallet: WalletItem) => void;
}

const WalletsList = ({
  wallets,
  onMoreClick,
  onEdit,
  onDelete,
}: WalletsListProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredWallets = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return wallets;
    return wallets.filter((wallet) =>
      wallet.name.toLowerCase().includes(query)
    );
  }, [wallets, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-bold font-heading text-gray-900">Daftar Wallet</h2>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari wallet..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredWallets.map((wallet) => (
          <WalletCard
            key={wallet.id}
            wallet={wallet}
            onMoreClick={onMoreClick}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default WalletsList;
