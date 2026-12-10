import { useState } from "react";
import FormDialog from "../FormDialog";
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

    const title = mode === "edit" ? "Edit Wallet" : "Tambah Wallet";
    const subtitle =
        mode === "edit"
            ? "Ubah nama dan saldo wallet ini."
            : "Wallet baru hanya tersimpan di perangkat ini sampai terhubung ke backend.";
    const submitLabel = mode === "edit" ? "Simpan Perubahan" : "Tambah Wallet";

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
        <FormDialog
            open={open}
            titleId="wallet-dialog-title"
            title={title}
            subtitle={subtitle}
            submitLabel={submitLabel}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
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
        </FormDialog>
    );
};

export default WalletFormDialog;
