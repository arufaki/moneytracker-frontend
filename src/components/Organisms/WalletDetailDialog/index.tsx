import { X, TriangleAlert } from "lucide-react";
import { useApi } from "../../../hooks/useApi";
import { useDialog } from "../../../hooks/useDialog";
import { walletsApi } from "../../../lib/api/services";
import type { Wallet } from "../../../lib/api/types";
import { formatRupiah } from "../../../utils/format";

interface WalletDetailDialogProps {
    walletId: number;
    onClose: () => void;
}

function formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

/**
 * Detail satu wallet dari API (`GET /api/wallets/:id`).
 * Kerangka visual mengikuti FormDialog (overlay + panel + tombol
 * tutup + Escape), tapi tanpa <form> karena ini tampilan baca saja.
 */
const WalletDetailDialog = ({ walletId, onClose }: WalletDetailDialogProps) => {
    useDialog({ open: true, onClose });
    const { data: wallet, isLoading, error, execute } = useApi<Wallet>(() =>
        walletsApi.get(walletId),
    );

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <button
                type="button"
                aria-label="Tutup dialog"
                onClick={onClose}
                className="absolute inset-0 bg-slate-900/40 cursor-pointer"
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="wallet-detail-title"
                className="relative w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="wallet-detail-title" className="text-lg font-bold font-heading text-gray-900">
                            Detail Wallet
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Informasi wallet dari server.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-5">
                    {isLoading ? (
                        <div role="status" aria-label="Memuat detail wallet" className="space-y-3">
                            <div className="h-5 w-2/3 motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-8 w-1/2 motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-4 w-full motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-4 w-3/4 motion-safe:animate-pulse rounded bg-slate-100" />
                        </div>
                    ) : error !== null ? (
                        <div className="space-y-3">
                            <p role="alert" className="flex items-start gap-2 text-sm text-rose-600">
                                <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                                {error}
                            </p>
                            <button
                                type="button"
                                onClick={execute}
                                className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                            >
                                Coba Lagi
                            </button>
                        </div>
                    ) : wallet !== null ? (
                        <dl className="space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">Nama</dt>
                                <dd className="font-semibold text-gray-900">{wallet.name}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">Saldo</dt>
                                <dd className="font-bold font-heading text-gray-900">
                                    {formatRupiah(wallet.balance)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">Dibuat</dt>
                                <dd className="text-gray-900">{formatDateTime(wallet.created_at)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">Terakhir diubah</dt>
                                <dd className="text-gray-900">{formatDateTime(wallet.updated_at)}</dd>
                            </div>
                        </dl>
                    ) : null}
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WalletDetailDialog;
