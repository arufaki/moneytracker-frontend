import { useRef } from "react";
import { LoaderCircle, TriangleAlert, X } from "lucide-react";
import { useDialog } from "../../../hooks/useDialog";
import { usePresence } from "../../../hooks/usePresence";
import { dialogOverlayClass, dialogPanelClass } from "../../../lib/dialogMotion";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    busyLabel: string;
    isBusy: boolean;
    /** Pesan error dari aksi sebelumnya, tampil di dalam dialog. */
    error: string | null;
    onClose: () => void;
    onConfirm: () => void;
}

/**
 * Konfirmasi aksi merusak ringan (mis. hapus foto profil).
 * Kerangka mengikuti pola CancelTransactionDialog: overlay,
 * bottom-sheet di mobile, Escape, aria-modal, fokus awal ke
 * "Tidak jadi" supaya Enter tidak sengaja mengonfirmasi.
 */
const ConfirmDialog = ({
    open,
    title,
    description,
    confirmLabel,
    busyLabel,
    isBusy,
    error,
    onClose,
    onConfirm,
}: ConfirmDialogProps) => {
    const { t } = useDisplaySettings();
    const panelRef = useRef<HTMLDivElement>(null);
    useDialog({ open, onClose, containerRef: panelRef });
    const { rendered, isClosing } = usePresence(open);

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
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-description"
                className={`relative w-full max-w-md rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6 ${dialogPanelClass(isClosing)}`}
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2
                            id="confirm-dialog-title"
                            className="font-heading text-lg font-bold text-gray-900"
                        >
                            {title}
                        </h2>
                        <p
                            id="confirm-dialog-description"
                            className="mt-0.5 text-sm leading-relaxed text-slate-500"
                        >
                            {description}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isBusy}
                        aria-label={t("common.closeDialog")}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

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
                        disabled={isBusy}
                        className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                        {t("common.neverMind")}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isBusy}
                        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-danger/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {isBusy && (
                            <LoaderCircle
                                className="h-4 w-4 motion-safe:animate-spin"
                                aria-hidden="true"
                            />
                        )}
                        {isBusy ? busyLabel : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
