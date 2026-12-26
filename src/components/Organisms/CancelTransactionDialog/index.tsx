import { useRef, useState } from "react";
import { LoaderCircle, TriangleAlert, X } from "lucide-react";
import { useDialog } from "../../../hooks/useDialog";
import { usePresence } from "../../../hooks/usePresence";
import { dialogOverlayClass, dialogPanelClass } from "../../../lib/dialogMotion";
import type { TransactionHistoryItem } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import {
    formatTransactionDate,
    isTransferPairCategory,
    signedAmountText,
    transactionTitle,
} from "../../../utils/transaction";

interface CancelTransactionDialogProps {
    /** Transaksi yang akan dibatalkan. `null` berarti dialog tertutup. */
    item: TransactionHistoryItem | null;
    isCancelling: boolean;
    /** Pesan error backend, ditampilkan di dalam dialog. */
    error: string | null;
    onClose: () => void;
    onConfirm: () => void;
}

/**
 * Konfirmasi pembatalan transaksi. Kerangka mengikuti pola FormDialog
 * (overlay, panel bottom-sheet di mobile, Escape, aria-modal), tombol
 * konfirmasi memakai warna danger karena aksinya menghapus catatan
 * dan mengembalikan saldo. Fokus awal ke tombol "Tidak jadi" supaya
 * Enter tidak sengaja membatalkan transaksi.
 */
const CancelTransactionDialog = ({
    item,
    isCancelling,
    error,
    onClose,
    onConfirm,
}: CancelTransactionDialogProps) => {
    const { t, formatMoney, locale } = useDisplaySettings();
    const panelRef = useRef<HTMLDivElement>(null);
    useDialog({ open: item !== null, onClose, containerRef: panelRef });
    const { rendered, isClosing } = usePresence(item !== null);

    // Item terakhir dipertahankan selama animasi keluar, karena
    // pemanggil mengosongkan `item` begitu dialog ditutup.
    const [lastItem, setLastItem] = useState(item);
    if (item !== null && item !== lastItem) {
        setLastItem(item);
    }
    const shownItem = item ?? lastItem;

    if (!rendered || shownItem === null) return null;

    const title = transactionTitle(shownItem);
    const isTransferPair = isTransferPairCategory(shownItem.category_name);
    const balanceEffect =
        shownItem.type === "expense"
            ? t("cancelTx.balanceUp", {
                  wallet: shownItem.wallet_name,
                  amount: formatMoney(shownItem.amount),
              })
            : t("cancelTx.balanceDown", {
                  wallet: shownItem.wallet_name,
                  amount: formatMoney(shownItem.amount),
              });

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <button
                type="button"
                tabIndex={-1}
                data-press="none"
                aria-label={t("common.closeDialog")}
                onClick={onClose}
                className={dialogOverlayClass(isClosing)}
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="cancel-transaction-title"
                className={`relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6 ${dialogPanelClass(isClosing)}`}
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2
                            id="cancel-transaction-title"
                            className="font-heading text-lg font-bold text-gray-900"
                        >
                            {t("cancelTx.title")}
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            {t("cancelTx.subtitle")}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isCancelling}
                        aria-label={t("common.closeDialog")}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 font-medium break-words text-gray-900 [overflow-wrap:anywhere]">
                            {title}
                        </p>
                        <p
                            className={`shrink-0 font-heading text-base font-bold whitespace-nowrap ${
                                shownItem.type === "income"
                                    ? "text-secondary"
                                    : "text-danger"
                            }`}
                        >
                            {signedAmountText(shownItem, formatMoney)}
                        </p>
                    </div>
                    <p className="mt-1 text-sm break-words text-slate-500">
                        {shownItem.type === "income" ? t("common.income") : t("common.expense")}{" "}
                        • {shownItem.category_name} • {shownItem.wallet_name}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">
                        {formatTransactionDate(shownItem.created_at, locale, t("common.dateUnavailable"))}
                    </p>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    {balanceEffect}
                    {isTransferPair &&
                        t("cancelTx.pairNote")}
                </p>

                {error !== null && (
                    <p
                        role="alert"
                        className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-relaxed text-rose-800"
                    >
                        <TriangleAlert
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">{error}</span>
                    </p>
                )}

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        data-dialog-initial-focus
                        onClick={onClose}
                        disabled={isCancelling}
                        className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                        {t("common.neverMind")}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isCancelling}
                        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-danger/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {isCancelling && (
                            <LoaderCircle
                                className="h-4 w-4 motion-safe:animate-spin"
                                aria-hidden="true"
                            />
                        )}
                        {isCancelling ? t("cancelTx.busy") : t("cancelTx.confirm")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CancelTransactionDialog;
