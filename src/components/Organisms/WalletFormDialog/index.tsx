import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { WalletItem } from "../../../data/dummyDashboard";

export interface WalletFormData {
    name: string;
    balance: number;
}

interface WalletFormDialogProps {
    open: boolean;
    mode: "add" | "edit";
    initial?: WalletItem | null;
    onClose: () => void;
    onSubmit: (data: WalletFormData) => void;
}

type FieldErrors = Partial<Record<"name" | "balance", string>>;

const WalletFormDialog = ({ open, mode, initial, onClose, onSubmit }: WalletFormDialogProps) => {
    const [name, setName] = useState(initial?.name ?? "");
    const [balanceText, setBalanceText] = useState(initial ? String(initial.balance) : "");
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

    const title = mode === "edit" ? "Edit Wallet" : "Tambah Wallet";

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        const next: FieldErrors = {};
        const balance = Number(balanceText);

        if (!name.trim()) {
            next.name = "Nama wallet wajib diisi.";
        }
        if (!balanceText.trim()) {
            next.balance = "Saldo awal wajib diisi.";
        } else if (!Number.isFinite(balance) || balance < 0) {
            next.balance = "Saldo harus berupa angka 0 atau lebih.";
        }

        setErrors(next);
        if (Object.keys(next).length > 0) return;
        onSubmit({ name: name.trim(), balance });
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
                aria-labelledby="wallet-dialog-title"
                className="relative w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="wallet-dialog-title" className="text-lg font-bold font-heading text-gray-900">
                            {title}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {mode === "edit"
                                ? "Ubah nama dan saldo wallet ini."
                                : "Wallet baru hanya tersimpan di perangkat ini sampai terhubung ke backend."}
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
                        <label htmlFor="wallet-name" className="block text-xs sm:text-sm font-medium text-slate-700">
                            Nama Wallet
                        </label>
                        <input
                            id="wallet-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                            }}
                            placeholder="Contoh: GoPay"
                            autoComplete="off"
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? "wallet-name-error" : undefined}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                        {errors.name && (
                            <p id="wallet-name-error" className="text-xs text-rose-600">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="wallet-balance" className="block text-xs sm:text-sm font-medium text-slate-700">
                            Saldo Awal (Rp)
                        </label>
                        <input
                            id="wallet-balance"
                            type="number"
                            min={0}
                            inputMode="numeric"
                            value={balanceText}
                            onChange={(e) => {
                                setBalanceText(e.target.value);
                                if (errors.balance) setErrors((prev) => ({ ...prev, balance: undefined }));
                            }}
                            placeholder="0"
                            autoComplete="off"
                            aria-invalid={Boolean(errors.balance)}
                            aria-describedby={errors.balance ? "wallet-balance-error" : undefined}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                        {errors.balance && (
                            <p id="wallet-balance-error" className="text-xs text-rose-600">
                                {errors.balance}
                            </p>
                        )}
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
                            {mode === "edit" ? "Simpan Perubahan" : "Tambah Wallet"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default WalletFormDialog;
