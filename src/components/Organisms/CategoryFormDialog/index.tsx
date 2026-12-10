import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { CategoryItem } from "../../../data/dummyCategories";

export interface CategoryFormData {
    name: string;
    type: "expense" | "income";
    description: string;
}

interface CategoryFormDialogProps {
    open: boolean;
    mode: "add" | "edit";
    initial?: CategoryItem | null;
    onClose: () => void;
    onSubmit: (data: CategoryFormData) => void;
}

type FieldErrors = Partial<Record<"name", string>>;

const CategoryFormDialog = ({ open, mode, initial, onClose, onSubmit }: CategoryFormDialogProps) => {
    const [name, setName] = useState(initial?.name ?? "");
    const [type, setType] = useState<"expense" | "income">(initial?.type ?? "expense");
    const [description, setDescription] = useState(initial?.description ?? "");
    const [errors, setErrors] = useState<FieldErrors>({});

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    const title = mode === "edit" ? "Edit Kategori" : "Tambah Kategori";

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        const next: FieldErrors = {};
        if (!name.trim()) {
            next.name = "Nama kategori wajib diisi.";
        }
        setErrors(next);
        if (Object.keys(next).length > 0) return;
        onSubmit({ name: name.trim(), type, description: description.trim() });
    };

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
                aria-labelledby="category-dialog-title"
                className="relative w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="category-dialog-title" className="text-lg font-bold font-heading text-gray-900">
                            {title}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {mode === "edit"
                                ? "Ubah nama, tipe, dan deskripsi kategori ini."
                                : "Kategori baru hanya tersimpan di perangkat ini sampai terhubung ke backend."}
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

                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="category-name" className="block text-xs sm:text-sm font-medium text-slate-700">
                            Nama Kategori
                        </label>
                        <input
                            id="category-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                            }}
                            placeholder="Contoh: Makanan"
                            autoComplete="off"
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? "category-name-error" : undefined}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                        {errors.name && (
                            <p id="category-name-error" className="text-xs text-rose-600">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <fieldset>
                        <legend className="block text-xs sm:text-sm font-medium text-slate-700">Tipe Kategori</legend>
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
                                Pengeluaran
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
                                Pemasukan
                            </label>
                        </div>
                    </fieldset>

                    <div className="space-y-1.5">
                        <label htmlFor="category-description" className="block text-xs sm:text-sm font-medium text-slate-700">
                            Deskripsi <span className="font-normal text-slate-400">(opsional)</span>
                        </label>
                        <textarea
                            id="category-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Contoh: Makanan dan minuman sehari-hari"
                            rows={2}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                    </div>

                    <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
                        >
                            {mode === "edit" ? "Simpan Perubahan" : "Tambah Kategori"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CategoryFormDialog;
