import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, User, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import logoSvg from "../../../assets/icons/logo.svg";

type FieldErrors = Partial<Record<"email" | "name" | "password", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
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
            // Backend registrasi belum tersedia. Ganti simulasi ini dengan
            // pemanggilan API registrasi menggunakan payload:
            // { email: email.trim(), name: name.trim(), password }
            await new Promise((resolve) => setTimeout(resolve, 600));
            navigate("/login");
        } catch {
            setError("Gagal mendaftar. Silakan coba lagi.");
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
                    {/* Email Field */}
                    <div className="space-y-1.5">
                        <label htmlFor="register-email" className="block text-xs sm:text-sm font-medium text-slate-700">Email</label>
                        <div className="relative flex items-center">
                            <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                <Mail size={18} strokeWidth={1.8} />
                            </div>
                            <input
                                id="register-email"
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    clearFieldError("email");
                                }}
                                placeholder="nama@email.com"
                                autoComplete="email"
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? "register-email-error" : undefined}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        {errors.email && (
                            <p id="register-email-error" className="text-xs text-rose-600">{errors.email}</p>
                        )}
                    </div>

                    {/* Full Name Field */}
                    <div className="space-y-1.5">
                        <label htmlFor="register-name" className="block text-xs sm:text-sm font-medium text-slate-700">Nama Lengkap</label>
                        <div className="relative flex items-center">
                            <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                <User size={18} strokeWidth={1.8} />
                            </div>
                            <input
                                id="register-name"
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    clearFieldError("name");
                                }}
                                placeholder="Budi Santoso"
                                autoComplete="name"
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={errors.name ? "register-name-error" : undefined}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        {errors.name && (
                            <p id="register-name-error" className="text-xs text-rose-600">{errors.name}</p>
                        )}
                    </div>

                    {/* Password Field */}
                    <div className="space-y-1.5">
                        <label htmlFor="register-password" className="block text-xs sm:text-sm font-medium text-slate-700">Password</label>
                        <div className="relative flex items-center">
                            <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                <Lock size={18} strokeWidth={1.8} />
                            </div>
                            <input
                                id="register-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    clearFieldError("password");
                                }}
                                placeholder="Minimal 8 karakter"
                                autoComplete="new-password"
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? "register-password-error" : undefined}
                                className="w-full pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                                className="absolute right-1 flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                            >
                                {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                            </button>
                        </div>
                        {errors.password && (
                            <p id="register-password-error" className="text-xs text-rose-600">{errors.password}</p>
                        )}
                    </div>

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
