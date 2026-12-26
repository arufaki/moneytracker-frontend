import { useEffect, useRef } from "react";
import { X, TriangleAlert } from "lucide-react";
import { useApi } from "../../../hooks/useApi";
import { useDialog } from "../../../hooks/useDialog";
import { usePresence } from "../../../hooks/usePresence";
import { dialogOverlayClass, dialogPanelClass } from "../../../lib/dialogMotion";
import { walletsApi } from "../../../lib/api/services";
import type { Wallet } from "../../../lib/api/types";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface WalletDetailDialogProps {
    walletId: number;
    open: boolean;
    onClose: () => void;
}

function formatDateTime(iso: string, locale: string): string {
    return new Date(iso).toLocaleString(locale, {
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
const WalletDetailDialog = ({ walletId, open, onClose }: WalletDetailDialogProps) => {
    const { t, formatMoney, locale } = useDisplaySettings();
    const panelRef = useRef<HTMLDivElement>(null);
    useDialog({ open, onClose, containerRef: panelRef });
    const { rendered, isClosing } = usePresence(open);
    const { data: wallet, isLoading, error, execute } = useApi<Wallet>(() =>
        walletsApi.get(walletId),
    );

    // Komponen tetap terpasang selama animasi keluar, jadi data
    // disegarkan tiap dialog dibuka lagi (saldo bisa berubah lewat
    // chat). Data lama tetap tampil sampai yang baru datang.
    const wasOpenRef = useRef(open);
    useEffect(() => {
        if (open && !wasOpenRef.current) execute();
        wasOpenRef.current = open;
    }, [open, execute]);

    if (!rendered) return null;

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
                aria-labelledby="wallet-detail-title"
                className={`relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:pb-6 ${dialogPanelClass(isClosing)}`}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="wallet-detail-title" className="text-lg font-bold font-heading text-gray-900">
                            {t("walletDetail.title")}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {t("walletDetail.subtitle")}
                        </p>
                    </div>
                    <button
                        type="button"
                        data-dialog-initial-focus
                        onClick={onClose}
                        aria-label={t("common.closeDialog")}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-5">
                    {isLoading && wallet === null ? (
                        <div role="status" aria-busy="true" aria-label={t("walletDetail.loading")} className="space-y-3">
                            <div className="h-5 w-2/3 motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-8 w-1/2 motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-4 w-full motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-4 w-3/4 motion-safe:animate-pulse rounded bg-slate-100" />
                        </div>
                    ) : error !== null && wallet === null ? (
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
                                {t("common.retry")}
                            </button>
                        </div>
                    ) : wallet !== null ? (
                        <dl className="space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">{t("walletDetail.name")}</dt>
                                <dd className="font-semibold text-gray-900">{wallet.name}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">{t("walletDetail.balance")}</dt>
                                <dd className="font-bold font-heading text-gray-900">
                                    {formatMoney(wallet.balance)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">{t("walletDetail.created")}</dt>
                                <dd className="text-gray-900">{formatDateTime(wallet.created_at, locale)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-slate-500">{t("walletDetail.updated")}</dt>
                                <dd className="text-gray-900">{formatDateTime(wallet.updated_at, locale)}</dd>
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
                        {t("common.close")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WalletDetailDialog;
