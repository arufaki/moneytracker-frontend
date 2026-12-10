import { useState } from "react";
import FormDialog from "../FormDialog";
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

    const title = mode === "edit" ? "Edit Kategori" : "Tambah Kategori";
    const subtitle =
        mode === "edit"
            ? "Ubah nama, tipe, dan deskripsi kategori ini."
            : "Kategori baru hanya tersimpan di perangkat ini sampai terhubung ke backend.";
    const submitLabel = mode === "edit" ? "Simpan Perubahan" : "Tambah Kategori";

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
        <FormDialog
            open={open}
            titleId="category-dialog-title"
            title={title}
            subtitle={subtitle}
            submitLabel={submitLabel}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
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
        </FormDialog>
    );
};

export default CategoryFormDialog;
