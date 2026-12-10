import { useState, useMemo } from "react";
import { Search, SearchX, Wallet } from "lucide-react";
import type { WalletItem } from "../../../data/dummyDashboard";
import WalletCard from "../../Molecules/WalletCard";

interface WalletsListProps {
  wallets: WalletItem[];
  onAddWallet?: () => void;
  onMoreClick?: (wallet: WalletItem) => void;
  onEdit?: (wallet: WalletItem) => void;
  onDelete?: (wallet: WalletItem) => void;
}

const WalletsList = ({
  wallets,
  onAddWallet,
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
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari wallet..."
            aria-label="Cari wallet"
            className="w-full min-h-11 pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          />
        </div>
      </div>

      {wallets.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0ECFC] text-primary">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Belum ada wallet</p>
            <p className="mt-0.5 text-xs text-gray-500">Tambah wallet pertamamu untuk mulai mencatat saldo.</p>
          </div>
          {onAddWallet && (
            <button
              type="button"
              onClick={onAddWallet}
              className="mt-1 flex min-h-11 items-center rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
            >
              Tambah Wallet
            </button>
          )}
        </div>
      ) : filteredWallets.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Tidak ada wallet yang cocok</p>
            <p className="mt-0.5 text-xs text-gray-500">Coba kata kunci lain untuk pencarian &ldquo;{searchQuery.trim()}&rdquo;.</p>
          </div>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-1 flex min-h-11 items-center rounded-xl border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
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
      )}
    </div>
  );
};

export default WalletsList;
