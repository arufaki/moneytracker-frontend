import { useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useDialog } from "../../../hooks/useDialog";
import { usePresence } from "../../../hooks/usePresence";
import { dialogOverlayClass, dialogPanelClass } from "../../../lib/dialogMotion";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface FormDialogProps {
    open: boolean;
    /** id untuk `aria-labelledby` (mis. "wallet-dialog-title"). */
    titleId: string;
    title: string;
    subtitle: string;
    submitLabel: string;
    onClose: () => void;
    onSubmit: (e: React.SubmitEvent) => void;
    children: ReactNode;
}

/**
 * Kerangka dialog form (bottom-sheet di mobile, dialog tengah di
 * desktop). Dipakai `WalletFormDialog` dan `CategoryFormDialog` yang
 * sebelumnya menduplikasi overlay, header, tombol tutup, dan tombol
 * aksi yang identik. Isi field tetap di dialog masing-masing; yang
 * disamakan di sini hanya kerangkanya sehingga tampilan dan perilaku
 * (termasuk Escape untuk menutup) identik.
 */
const FormDialog = ({
    open,
    titleId,
    title,
    subtitle,
    submitLabel,
    onClose,
    onSubmit,
    children,
}: FormDialogProps) => {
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
                aria-labelledby={titleId}
                className={`relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:pb-6 ${dialogPanelClass(isClosing)}`}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id={titleId} className="text-lg font-bold font-heading text-gray-900">
                            {title}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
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

                <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
                    {children}

                    <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                        >
                            {t("common.cancel")}
                        </button>
                        <button
                            type="submit"
                            className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
                        >
                            {submitLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FormDialog;
