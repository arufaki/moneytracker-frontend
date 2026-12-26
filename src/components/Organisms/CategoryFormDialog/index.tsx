import { useState } from "react";
import FormDialog from "../FormDialog";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

export interface CategoryFormData {
    name: string;
    type: "expense" | "income";
}

interface CategoryFormDialogProps {
    open: boolean;
    onClose: () => void;
    /**
     * Membuat kategori lewat API. Harus throw kalau gagal supaya dialog
     * menampilkan error dan tetap terbuka; kalau resolve, halaman
     * menutup dialog setelah me-refresh daftar.
     */
    onSubmit: (data: CategoryFormData) => Promise<void>;
}

type FieldErrors = Partial<Record<"name", string>>;

/**
 * Dialog tambah kategori (hanya tambah, backend tidak punya endpoint
 * ubah kategori, jadi mode edit dihapus bersama aksi Edit di kartu).
 * Backend juga tidak menyimpan deskripsi, jadi field itu dihapus.
 */
const CategoryFormDialog = ({ open, onClose, onSubmit }: CategoryFormDialogProps) => {
    const { t } = useDisplaySettings();
    const [name, setName] = useState("");
    const [type, setType] = useState<"expense" | "income">("expense");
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
            setType("expense");
            setErrors({});
            setSubmitError(null);
        }
    }

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        const next: FieldErrors = {};
        if (!name.trim()) {
            next.name = t("categoryForm.nameRequired");
        }
        setErrors(next);
        if (Object.keys(next).length > 0) return;

        setIsSubmitting(true);
        setSubmitError(null);
        void onSubmit({ name: name.trim(), type })
            .catch((err: unknown) => {
                // Pesan ApiError dari client.ts sudah ramah pengguna.
                setSubmitError(
                    err instanceof Error
                        ? err.message
                        : t("categoryForm.failed"),
                );
            })
            .finally(() => setIsSubmitting(false));
    };

    return (
        <FormDialog
            open={open}
            titleId="category-dialog-title"
            title={t("categories.add")}
            subtitle={t("categoryForm.subtitle")}
            submitLabel={isSubmitting ? t("common.saving") : t("categories.add")}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            {submitError !== null && (
                <p role="alert" className="text-xs text-rose-600">
                    {submitError}
                </p>
            )}

            <div className="space-y-1.5">
                <label htmlFor="category-name" className="block text-xs sm:text-sm font-medium text-slate-700">
                    {t("categoryForm.name")}
                </label>
                <input
                    id="category-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={t("categoryForm.namePlaceholder")}
                    autoComplete="off"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "category-name-error" : undefined}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                />
                {errors.name && (
                    <p id="category-name-error" className="text-xs text-rose-600">
                        {errors.name}
                    </p>
                )}
            </div>

            <fieldset>
                <legend className="block text-xs sm:text-sm font-medium text-slate-700">{t("categoryForm.type")}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                    <label
                        htmlFor="category-type-expense"
                        className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                            type === "expense"
                                ? "border-danger/40 bg-rose-50 text-danger"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        <input
                            id="category-type-expense"
                            type="radio"
                            name="category-type"
                            value="expense"
                            checked={type === "expense"}
                            onChange={() => setType("expense")}
                            className="h-4 w-4 accent-danger cursor-pointer"
                        />
                        {t("common.expense")}
                    </label>
                    <label
                        htmlFor="category-type-income"
                        className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                            type === "income"
                                ? "border-secondary/40 bg-emerald-50 text-secondary"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        <input
                            id="category-type-income"
                            type="radio"
                            name="category-type"
                            value="income"
                            checked={type === "income"}
                            onChange={() => setType("income")}
                            className="h-4 w-4 accent-secondary cursor-pointer"
                        />
                        {t("common.income")}
                    </label>
                </div>
            </fieldset>
        </FormDialog>
    );
};

export default CategoryFormDialog;
