import { useState } from "react";
import FormDialog from "../FormDialog";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import {
    formatThousandsInput,
    parseThousandsInput,
} from "../../../utils/format";

export interface WalletFormData {
    name: string;
    balance: number;
}

interface WalletFormDialogProps {
    open: boolean;
    onClose: () => void;
    /**
     * Membuat wallet lewat API. Harus throw kalau gagal supaya dialog
     * menampilkan error dan tetap terbuka; kalau resolve, halaman
     * menutup dialog setelah me-refresh daftar.
     */
    onSubmit: (data: WalletFormData) => Promise<void>;
}

type FieldErrors = Partial<Record<"name" | "balance", string>>;

/**
 * Dialog tambah wallet (hanya tambah, backend tidak punya endpoint
 * ubah wallet, jadi mode edit dihapus bersama aksi Edit di kartu).
 */
const WalletFormDialog = ({ open, onClose, onSubmit }: WalletFormDialogProps) => {
    const { t } = useDisplaySettings();
    const [name, setName] = useState("");
    const [balanceText, setBalanceText] = useState("");
    const [errors, setErrors] = useState<FieldErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Form segar tiap dialog dibuka. Reset saat membuka (bukan
    // remount lewat key) supaya animasi keluar dialog tidak
    // terpotong dan isi form tidak hilang di tengah animasi tutup.
    const [prevOpen, setPrevOpen] = useState(open);
    if (prevOpen !== open) {
        setPrevOpen(open);
        if (open) {
            setName("");
            setBalanceText("");
            setErrors({});
            setSubmitError(null);
        }
    }

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        const next: FieldErrors = {};
        const balance = parseThousandsInput(balanceText);

        if (!name.trim()) {
            next.name = t("walletForm.nameRequired");
        }
        if (!balanceText.trim()) {
            next.balance = t("walletForm.balanceRequired");
        } else if (!Number.isFinite(balance) || balance < 0) {
            next.balance = t("walletForm.balanceInvalid");
        }

        setErrors(next);
        if (Object.keys(next).length > 0) return;

        setIsSubmitting(true);
        setSubmitError(null);
        void onSubmit({ name: name.trim(), balance })
            .catch((err: unknown) => {
                // Pesan ApiError dari client.ts sudah ramah pengguna.
                setSubmitError(
                    err instanceof Error
                        ? err.message
                        : t("walletForm.failed"),
                );
            })
            .finally(() => setIsSubmitting(false));
    };

    return (
        <FormDialog
            open={open}
            titleId="wallet-dialog-title"
            title={t("walletForm.title")}
            subtitle={t("walletForm.subtitle")}
            submitLabel={isSubmitting ? t("common.saving") : t("walletForm.title")}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            {submitError !== null && (
                <p role="alert" className="text-xs text-rose-600">
                    {submitError}
                </p>
            )}

            <div className="space-y-1.5">
                <label htmlFor="wallet-name" className="block text-xs sm:text-sm font-medium text-slate-700">
                    {t("walletForm.name")}
                </label>
                <input
                    id="wallet-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={t("walletForm.namePlaceholder")}
                    autoComplete="off"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "wallet-name-error" : undefined}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                />
                {errors.name && (
                    <p id="wallet-name-error" className="text-xs text-rose-600">
                        {errors.name}
                    </p>
                )}
            </div>

            <div className="space-y-1.5">
                <label htmlFor="wallet-balance" className="block text-xs sm:text-sm font-medium text-slate-700">
                    {t("walletForm.initialBalance")}
                </label>
                <div className="relative">
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base sm:text-sm font-medium text-slate-500"
                    >
                        Rp
                    </span>
                    <input
                        id="wallet-balance"
                        type="text"
                        inputMode="numeric"
                        value={balanceText}
                        onChange={(e) => {
                            setBalanceText(formatThousandsInput(e.target.value));
                            if (errors.balance) setErrors((prev) => ({ ...prev, balance: undefined }));
                        }}
                        placeholder="0"
                        autoComplete="off"
                        aria-invalid={Boolean(errors.balance)}
                        aria-describedby={errors.balance ? "wallet-balance-error" : undefined}
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                    />
                </div>
                {errors.balance && (
                    <p id="wallet-balance-error" className="text-xs text-rose-600">
                        {errors.balance}
                    </p>
                )}
            </div>
        </FormDialog>
    );
};

export default WalletFormDialog;
