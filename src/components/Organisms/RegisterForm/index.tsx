import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, User, ArrowRight } from "lucide-react";
import logoSvg from "../../../assets/icons/logo.svg";
import AuthField from "../../Molecules/AuthField";
import PasswordField from "../../Molecules/PasswordField";
import { usePasswordVisibility } from "../../../hooks/usePasswordVisibility";
import { authApi } from "../../../lib/api/services";
import { mapAuthError } from "../../../lib/api/authErrors";
import { EMAIL_PATTERN } from "../../../utils/validation";

type FieldErrors = Partial<Record<"email" | "name" | "password", string>>;

export default function RegisterForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const { showPassword, toggleShowPassword } = usePasswordVisibility();
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState<string | null>(null);

    const validate = (): FieldErrors => {
        const next: FieldErrors = {};

        if (!email.trim()) {
            next.email = "Email wajib diisi.";
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            next.email = "Format email tidak valid.";
        }

        if (!name.trim()) {
            next.name = "Nama lengkap wajib diisi.";
        }

        if (!password) {
            next.password = "Password wajib diisi.";
        } else if (password.length < 8) {
            next.password = "Password minimal 8 karakter.";
        }

        return next;
    };

    const clearFieldError = (field: keyof FieldErrors) => {
        if (!errors[field]) return;
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setError(null);

        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsLoading(true);
        try {
            await authApi.register({
                email: email.trim(),
                name: name.trim(),
                password,
            });
            navigate("/login", {
                state: { registered: true, email: email.trim() },
            });
        } catch (err: unknown) {
            setError(mapAuthError(err));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 w-full lg:flex-[0.5] bg-white border border-slate-100 flex flex-col">
            <div className="flex-1 flex flex-col justify-center lg:justify-start p-6 sm:p-10 lg:p-20">
                {/* Logo Icon */}
                <div className="flex justify-center mb-6">
                    <img src={logoSvg} alt="Money Tracker AI" className="w-12 h-12 object-contain" />
                </div>

                {/* Heading */}
                <div className="text-center mb-8 space-y-1.5">
                    <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900">Buat akun baru</h2>
                    <p className="text-xs sm:text-sm text-slate-500">Daftar untuk mulai mengelola keuanganmu</p>
                </div>

                {/* Error Alert */}
                {error && (
                    <div role="alert" className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <AuthField
                        id="register-email"
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(value) => {
                            setEmail(value);
                            clearFieldError("email");
                        }}
                        placeholder="nama@email.com"
                        autoComplete="email"
                        icon={<Mail size={18} strokeWidth={1.8} />}
                        error={errors.email}
                    />

                    <AuthField
                        id="register-name"
                        label="Nama Lengkap"
                        type="text"
                        value={name}
                        onChange={(value) => {
                            setName(value);
                            clearFieldError("name");
                        }}
                        placeholder="Budi Santoso"
                        autoComplete="name"
                        icon={<User size={18} strokeWidth={1.8} />}
                        error={errors.name}
                    />

                    <PasswordField
                        id="register-password"
                        label="Password"
                        value={password}
                        onChange={(value) => {
                            setPassword(value);
                            clearFieldError("password");
                        }}
                        placeholder="Minimal 8 karakter"
                        autoComplete="new-password"
                        error={errors.password}
                        showPassword={showPassword}
                        onToggleShowPassword={toggleShowPassword}
                    />

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/25 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span>{isLoading ? "Memproses..." : "Daftar"}</span>
                        {!isLoading && <ArrowRight size={16} strokeWidth={2.2} />}
                    </button>
                </form>

                {/* Login link */}
                <div className="mt-8 text-center text-xs sm:text-sm text-slate-500">
                    Sudah punya akun?{" "}
                    <Link to="/login" className="font-semibold text-primary hover:underline hover:opacity-90">
                        Masuk
                    </Link>
                </div>
            </div>
        </div>
    );
}
