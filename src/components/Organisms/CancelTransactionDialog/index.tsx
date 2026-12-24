import { useRef } from "react";
import { LoaderCircle, TriangleAlert, X } from "lucide-react";
import { useDialog } from "../../../hooks/useDialog";
import type { TransactionHistoryItem } from "../../../lib/api/types";
import { formatRupiah } from "../../../utils/format";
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
    const panelRef = useRef<HTMLDivElement>(null);
    useDialog({ open: item !== null, onClose, containerRef: panelRef });

    if (item === null) return null;

    const title = transactionTitle(item);
    const isTransferPair = isTransferPairCategory(item.category_name);
    const balanceEffect =
        item.type === "expense"
            ? `Saldo ${item.wallet_name} akan bertambah ${formatRupiah(item.amount)}.`
            : `Saldo ${item.wallet_name} akan berkurang ${formatRupiah(item.amount)}.`;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <button
                type="button"
                tabIndex={-1}
                aria-label="Tutup dialog"
                onClick={onClose}
                className="absolute inset-0 cursor-pointer bg-slate-900/40"
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="cancel-transaction-title"
                className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2
                            id="cancel-transaction-title"
                            className="font-heading text-lg font-bold text-gray-900"
                        >
                            Batalkan transaksi ini?
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Catatan dihapus dan saldo wallet dikembalikan.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isCancelling}
                        aria-label="Tutup dialog"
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
                                item.type === "income"
                                    ? "text-secondary"
                                    : "text-danger"
                            }`}
                        >
                            {signedAmountText(item)}
                        </p>
                    </div>
                    <p className="mt-1 text-sm break-words text-slate-500">
                        {item.type === "income" ? "Pemasukan" : "Pengeluaran"}{" "}
                        • {item.category_name} • {item.wallet_name}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">
                        {formatTransactionDate(item.created_at)}
                    </p>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    {balanceEffect}
                    {isTransferPair &&
                        " Pasangan transfernya juga ikut dibatalkan, jadi saldo kedua wallet kembali seperti sebelum transfer."}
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
                        Tidak jadi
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
                        {isCancelling
                            ? "Membatalkan..."
                            : "Ya, batalkan transaksi"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CancelTransactionDialog;
