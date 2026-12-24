import type { ReactNode } from "react";

interface AuthFieldProps {
    id: string;
    label: string;
    type: string;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    autoComplete?: string;
    /** Ikon di kiri input (mis. `<Mail size={18} strokeWidth={1.8} />`). */
    icon: ReactNode;
    error?: string;
    /** Teks bantuan di bawah field, terhubung lewat aria-describedby. */
    hint?: string;
    readOnly?: boolean;
    disabled?: boolean;
    maxLength?: number;
}

/**
 * Field teks dengan ikon di kiri (email, nama lengkap). Dipakai form
 * Login, Register, dan Settings yang sebelumnya menduplikasi blok
 * label + input + pesan error yang sama.
 *
 * Ukuran teks 16px di mobile supaya browser HP tidak zoom otomatis
 * saat field difokuskan, 14px mulai breakpoint sm.
 */
const AuthField = ({
    id,
    label,
    type,
    value,
    onChange,
    placeholder,
    autoComplete,
    icon,
    error,
    hint,
    readOnly = false,
    disabled = false,
    maxLength,
}: AuthFieldProps) => {
    const describedBy =
        [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
            .filter(Boolean)
            .join(" ") || undefined;

    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-xs sm:text-sm font-medium text-slate-700">
                {label}
            </label>
            <div className="relative flex items-center">
                <div className="absolute left-3.5 pointer-events-none text-slate-400">{icon}</div>
                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    readOnly={readOnly}
                    disabled={disabled}
                    maxLength={maxLength}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl text-base sm:text-sm placeholder:text-slate-400 transition-colors ${
                        readOnly
                            ? "border-slate-200 bg-slate-50 text-slate-600"
                            : "border-slate-200 bg-white text-slate-900 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                />
            </div>
            {hint && !error && (
                <p id={`${id}-hint`} className="text-xs text-slate-500">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} role="alert" className="text-xs text-rose-600">
                    {error}
                </p>
            )}
        </div>
    );
};

export default AuthField;
