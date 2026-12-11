import { useCallback } from "react";
import { SearchX, Wallet } from "lucide-react";
import type { Wallet as ApiWallet } from "../../../lib/api/types";
import WalletCard from "../../Molecules/WalletCard";
import SearchInput from "../../Molecules/SearchInput";
import EmptyState from "../../Molecules/EmptyState";
import { useListFilter } from "../../../hooks/useListFilter";

interface WalletsListProps {
    wallets: ApiWallet[];
    onAddWallet?: () => void;
    onSelect?: (wallet: ApiWallet) => void;
}

const WalletsList = ({ wallets, onAddWallet, onSelect }: WalletsListProps) => {
    const getSearchText = useCallback((wallet: ApiWallet) => wallet.name, []);
    const {
        searchQuery,
        setSearchQuery,
        filteredItems: filteredWallets,
        resetSearch,
    } = useListFilter(wallets, getSearchText);

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold font-heading text-gray-900">Daftar Wallet</h2>
                <SearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Cari wallet..."
                    ariaLabel="Cari wallet"
                />
            </div>

            {wallets.length === 0 ? (
                <EmptyState
                    icon={<Wallet className="h-6 w-6" aria-hidden="true" />}
                    tone="primary"
                    title="Belum ada wallet"
                    subtitle="Tambah wallet pertamamu untuk mulai mencatat saldo."
                    action={
                        onAddWallet
                            ? { label: "Tambah Wallet", onClick: onAddWallet, variant: "primary" }
                            : null
                    }
                />
            ) : filteredWallets.length === 0 ? (
                <EmptyState
                    icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
                    tone="muted"
                    title="Tidak ada wallet yang cocok"
                    subtitle={
                        <>
                            Coba kata kunci lain untuk pencarian &ldquo;{searchQuery.trim()}&rdquo;.
                        </>
                    }
                    action={{ label: "Reset Pencarian", onClick: resetSearch, variant: "secondary" }}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredWallets.map((wallet) => (
                        <WalletCard key={wallet.id} wallet={wallet} onSelect={onSelect} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default WalletsList;
