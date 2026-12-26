import { useCallback, useMemo, useState } from "react";
import { TriangleAlert } from "lucide-react";
import WalletsHeader from "../components/Organisms/WalletsHeader";
import WalletsSummary from "../components/Organisms/WalletsSummary";
import WalletsList from "../components/Organisms/WalletsList";
import WalletFormDialog from "../components/Organisms/WalletFormDialog";
import type { WalletFormData } from "../components/Organisms/WalletFormDialog";
import WalletDetailDialog from "../components/Organisms/WalletDetailDialog";
import EmptyState from "../components/Molecules/EmptyState";
import { useApi } from "../hooks/useApi";
import { walletsApi } from "../lib/api/services";
import { queryCache } from "../lib/api/queryCache";
import type { Wallet } from "../lib/api/types";
import { useDisplaySettings } from "../hooks/useDisplaySettings";

/**
 * Daftar wallet dari API (`GET /api/wallets`), bukan lagi dummy lokal.
 *
 * Backend tidak punya endpoint ubah/hapus wallet, jadi aksi Edit/Hapus
 * lokal dari Fase 1 dihapus: tidak ada lagi tombol yang seolah-olah
 * menyimpan perubahan tapi hilang saat refresh.
 */
const Wallets = () => {
    const { t } = useDisplaySettings();
    const {
        data: wallets,
        isLoading,
        error,
        execute: refetchWallets,
        setData: setWallets,
    } = useApi<Wallet[]>(
        () => queryCache.get("wallets:list", () => walletsApi.list()),
        { refreshKeys: ["wallets"] },
    );
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [selectedWalletId, setSelectedWalletId] = useState<number | null>(
        null,
    );
    // Terpisah dari selectedWalletId supaya dialog detail tetap
    // terpasang selama animasi keluarnya.
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const walletList = wallets ?? [];
    const totalBalance = useMemo(
        () =>
            (wallets ?? []).reduce((acc, curr) => acc + curr.balance, 0),
        [wallets],
    );

    const handleCreate = useCallback(
        async (form: WalletFormData) => {
            const created = await walletsApi.create(form);
            // Tampilkan langsung: refetch masih jalan, daftar tidak boleh
            // terlihat gagal dengan state lama.
            setWallets((prev) => [...(prev ?? []), created]);
            // Invalidate memicu silent refetch lewat subscription
            // useApi, tidak perlu refetch manual lagi.
            queryCache.invalidate("wallets");
            setIsAddOpen(false);
        },
        [setWallets],
    );

    return (
        <div className="space-y-4 sm:space-y-6">
            <WalletsHeader onAddWallet={() => setIsAddOpen(true)} />

            {isLoading && wallets === null ? (
                <div
                    role="status"
                    aria-busy="true"
                    aria-label={t("dashboard.loadingWallets")}
                    className="space-y-4"
                >
                    <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                        <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                    </div>
                </div>
            ) : error !== null && wallets === null ? (
                <EmptyState
                    icon={<TriangleAlert className="h-6 w-6" aria-hidden="true" />}
                    tone="muted"
                    title={t("wallets.loadFailed")}
                    subtitle={error}
                    action={{
                        label: t("common.retry"),
                        onClick: refetchWallets,
                        variant: "secondary",
                    }}
                />
            ) : (
                <>
                    <WalletsSummary
                        totalBalance={totalBalance}
                        walletCount={walletList.length}
                    />
                    <WalletsList
                        wallets={walletList}
                        onAddWallet={() => setIsAddOpen(true)}
                        onSelect={(wallet) => {
                            setSelectedWalletId(wallet.id);
                            setIsDetailOpen(true);
                        }}
                    />
                </>
            )}

            <WalletFormDialog
                open={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onSubmit={handleCreate}
            />
            {selectedWalletId !== null && (
                <WalletDetailDialog
                    key={selectedWalletId}
                    walletId={selectedWalletId}
                    open={isDetailOpen}
                    onClose={() => setIsDetailOpen(false)}
                />
            )}
        </div>
    );
};

export default Wallets;
