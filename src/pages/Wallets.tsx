import { useMemo, useState } from "react";
import WalletsHeader from "../components/Organisms/WalletsHeader";
import WalletsSummary from "../components/Organisms/WalletsSummary";
import WalletsList from "../components/Organisms/WalletsList";
import WalletFormDialog from "../components/Organisms/WalletFormDialog";
import type { WalletFormData } from "../components/Organisms/WalletFormDialog";
import { dummyWallets } from "../data/dummyDashboard";
import type { WalletItem } from "../data/dummyDashboard";

interface DialogState {
    mode: "add" | "edit";
    wallet: WalletItem | null;
}

const Wallets = () => {
    // State lokal (UI only). Belum tersimpan ke backend; Fase 2 akan
    // mengganti ini dengan pemanggilan API wallets.
    const [wallets, setWallets] = useState<WalletItem[]>(dummyWallets.data);
    const [dialog, setDialog] = useState<DialogState | null>(null);

    const totalBalance = useMemo(
        () => wallets.reduce((acc, curr) => acc + curr.balance, 0),
        [wallets]
    );

    const handleSubmit = (data: WalletFormData) => {
        if (dialog?.mode === "edit" && dialog.wallet) {
            const editedId = dialog.wallet.id;
            setWallets((prev) =>
                prev.map((wallet) =>
                    wallet.id === editedId
                        ? { ...wallet, name: data.name, balance: data.balance, updated_at: new Date().toISOString() }
                        : wallet
                )
            );
        } else {
            const nextId = wallets.reduce((max, wallet) => Math.max(max, wallet.id), 0) + 1;
            const now = new Date().toISOString();
            setWallets((prev) => [
                ...prev,
                { id: nextId, name: data.name, balance: data.balance, created_at: now, updated_at: now },
            ]);
        }
        setDialog(null);
    };

    const handleDelete = (wallet: WalletItem) => {
        setWallets((prev) => prev.filter((item) => item.id !== wallet.id));
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            <WalletsHeader onAddWallet={() => setDialog({ mode: "add", wallet: null })} />
            <WalletsSummary totalBalance={totalBalance} walletCount={wallets.length} />
            <WalletsList
                wallets={wallets}
                onAddWallet={() => setDialog({ mode: "add", wallet: null })}
                onEdit={(wallet) => setDialog({ mode: "edit", wallet })}
                onDelete={handleDelete}
            />
            <WalletFormDialog
                key={dialog ? `${dialog.mode}-${dialog.wallet?.id ?? "new"}` : "closed"}
                open={dialog !== null}
                mode={dialog?.mode ?? "add"}
                initial={dialog?.wallet}
                onClose={() => setDialog(null)}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default Wallets;
