import { useMemo } from "react";
import WalletsHeader from "../components/Organisms/WalletsHeader";
import WalletsSummary from "../components/Organisms/WalletsSummary";
import WalletsList from "../components/Organisms/WalletsList";
import WalletFormDialog from "../components/Organisms/WalletFormDialog";
import type { WalletFormData } from "../components/Organisms/WalletFormDialog";
import { useCrudList } from "../hooks/useCrudList";
import { dummyWallets } from "../data/dummyDashboard";
import type { WalletItem } from "../data/dummyDashboard";

const Wallets = () => {
    // State lokal (UI only). Belum tersimpan ke backend; Fase 2 akan
    // mengganti ini dengan pemanggilan API wallets.
    const {
        items: wallets,
        dialog,
        openAdd,
        openEdit,
        closeDialog,
        handleSubmit,
        handleDelete,
    } = useCrudList<WalletItem, WalletFormData>(dummyWallets.data, {
        createItem: (data, nextId, now) => ({
            id: nextId,
            name: data.name,
            balance: data.balance,
            created_at: now,
            updated_at: now,
        }),
        updateItem: (wallet, data) => ({
            ...wallet,
            name: data.name,
            balance: data.balance,
            updated_at: new Date().toISOString(),
        }),
    });

    const totalBalance = useMemo(
        () => wallets.reduce((acc, curr) => acc + curr.balance, 0),
        [wallets]
    );

    return (
        <div className="space-y-4 sm:space-y-6">
            <WalletsHeader onAddWallet={openAdd} />
            <WalletsSummary totalBalance={totalBalance} walletCount={wallets.length} />
            <WalletsList
                wallets={wallets}
                onAddWallet={openAdd}
                onEdit={openEdit}
                onDelete={handleDelete}
            />
            <WalletFormDialog
                key={dialog ? `${dialog.mode}-${dialog.item?.id ?? "new"}` : "closed"}
                open={dialog !== null}
                mode={dialog?.mode ?? "add"}
                initial={dialog?.item}
                onClose={closeDialog}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default Wallets;
