import type { ReactNode } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface PasswordFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    autoComplete: string;
    error?: string;
    showPassword: boolean;
    onToggleShowPassword: () => void;
    /** Elemen tambahan di baris label (mis. tombol "Lupa password?" di Login). */
    labelExtra?: ReactNode;
    /** Catatan di bawah field (mis. info reset password di Login). */
    hint?: ReactNode;
}

/**
 * Field password dengan ikon gembok + tombol lihat/sembunyikan.
 * Dipakai form Login dan Register yang sebelumnya menduplikasi blok
 * ini (hanya id, placeholder, dan `autoComplete` yang beda).
 * Visibilitas dikendalikan dari luar (`usePasswordVisibility`) supaya
 * beberapa field bisa berbagi satu toggle (seperti di Settings).
 */
const PasswordField = ({
    id,
    label,
    value,
    onChange,
    placeholder,
    autoComplete,
    error,
    showPassword,
    onToggleShowPassword,
    labelExtra,
    hint,
}: PasswordFieldProps) => {
    const { t } = useDisplaySettings();
    return (
        <div className="space-y-1.5">
            {labelExtra ? (
                <div className="flex items-center justify-between gap-2">
                    <label htmlFor={id} className="block text-xs sm:text-sm font-medium text-slate-700">
                        {label}
                    </label>
                    {labelExtra}
                </div>
            ) : (
                <label htmlFor={id} className="block text-xs sm:text-sm font-medium text-slate-700">
                    {label}
                </label>
            )}
            <div className="relative flex items-center">
                <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Lock size={18} strokeWidth={1.8} aria-hidden="true" />
                </div>
                <input
                    id={id}
                    type={showPassword ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="w-full pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-xl text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                />
                <button
                    type="button"
                    onClick={onToggleShowPassword}
                    aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                    className="absolute right-1 flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                    {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                </button>
            </div>
            {error && (
                <p id={`${id}-error`} className="text-xs text-rose-600">
                    {error}
                </p>
            )}
            {hint}
        </div>
    );
};

export default PasswordField;
