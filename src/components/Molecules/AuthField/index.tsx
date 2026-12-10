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
}

/**
 * Field teks dengan ikon di kiri (email, nama lengkap). Dipakai form
 * Login, Register, dan Settings yang sebelumnya menduplikasi blok
 * label + input + pesan error yang sama.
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
}: AuthFieldProps) => {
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
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
            </div>
            {error && (
                <p id={`${id}-error`} className="text-xs text-rose-600">
                    {error}
                </p>
            )}
        </div>
    );
};

export default AuthField;
