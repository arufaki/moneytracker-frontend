import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import logoSvg from "../../../assets/icons/logo.svg";

type FieldErrors = Partial<Record<"email" | "password", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState<string | null>(null);
    const [forgotNote, setForgotNote] = useState(false);
    const [googleNote, setGoogleNote] = useState(false);

    const validate = (): FieldErrors => {
        const next: FieldErrors = {};

        if (!email.trim()) {
            next.email = "Email wajib diisi.";
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            next.email = "Format email tidak valid.";
        }

        if (!password) {
            next.password = "Password wajib diisi.";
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
            // Backend auth service belum tersedia di repo frontend saat ini.
            // Memenuhi kontrak login: validasi, loading state, error handling, redirect ke dashboard.
            await new Promise((resolve) => setTimeout(resolve, 600));
            navigate("/");
        } catch {
            setError("Gagal masuk. Silakan periksa kembali email dan password Anda.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 w-full lg:flex-[0.5] bg-white border border-slate-100 flex flex-col">
            <div className="flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-20">
                {/* Logo Icon + App Name (nama tampil di mobile saja) */}
                <div className="flex flex-col items-center gap-2 mb-6">
                    <img src={logoSvg} alt="Money Tracker AI" className="w-12 h-12 object-contain" />
                    <span className="text-base font-bold tracking-tight text-slate-900 lg:hidden">Money Tracker AI</span>
                </div>

                {/* Heading */}
                <div className="text-center mb-8 space-y-1.5">
                    <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900">Selamat datang kembali</h2>
                    <p className="text-xs sm:text-sm text-slate-500">Masuk ke akun Money Tracker AI</p>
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
                        <label htmlFor="login-email" className="block text-xs sm:text-sm font-medium text-slate-700">
                            Email
                        </label>
                        <div className="relative flex items-center">
                            <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                <Mail size={18} strokeWidth={1.8} aria-hidden="true" />
                            </div>
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    clearFieldError("email");
                                }}
                                placeholder="nama@email.com"
                                autoComplete="email"
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? "login-email-error" : undefined}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        {errors.email && (
                            <p id="login-email-error" className="text-xs text-rose-600">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    {/* Password Field */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <label htmlFor="login-password" className="block text-xs sm:text-sm font-medium text-slate-700">
                                Password
                            </label>
                            <button
                                type="button"
                                onClick={() => setForgotNote((prev) => !prev)}
                                aria-expanded={forgotNote}
                                className="min-h-11 px-1 text-xs font-medium text-primary hover:underline hover:opacity-90 cursor-pointer"
                            >
                                Lupa password?
                            </button>
                        </div>
                        <div className="relative flex items-center">
                            <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                <Lock size={18} strokeWidth={1.8} aria-hidden="true" />
                            </div>
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    clearFieldError("password");
                                }}
                                placeholder="Masukkan password"
                                autoComplete="current-password"
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? "login-password-error" : undefined}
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
                            <p id="login-password-error" className="text-xs text-rose-600">
                                {errors.password}
                            </p>
                        )}
                        {forgotNote && (
                            <p role="status" className="text-xs text-slate-500">
                                Fitur reset password segera hadir.
                            </p>
                        )}
                    </div>

                    {/* Remember Me */}
                    <div className="flex min-h-11 items-center gap-2">
                        <input
                            id="remember-me"
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="h-5 w-5 shrink-0 rounded border-slate-300 text-primary focus:ring-primary/30 accent-primary cursor-pointer"
                        />
                        <label htmlFor="remember-me" className="text-xs sm:text-sm text-slate-600 select-none cursor-pointer">
                            Ingat saya
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/25 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span>{isLoading ? "Memproses..." : "Masuk"}</span>
                        {!isLoading && <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />}
                    </button>
                </form>

                {/* Divider */}
                <div className="relative my-6 flex items-center justify-center">
                    <div className="w-full border-t border-slate-200"></div>
                    <span className="absolute bg-white px-3 text-xs text-slate-400">atau</span>
                </div>

                {/* Google Auth Button */}
                <button
                    type="button"
                    onClick={() => setGoogleNote((prev) => !prev)}
                    aria-expanded={googleNote}
                    className="w-full flex min-h-11 items-center justify-center gap-3 py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Lanjutkan dengan Google</span>
                </button>
                {googleNote && (
                    <p role="status" className="mt-3 text-center text-xs text-slate-500">
                        Lanjutkan dengan Google segera hadir.
                    </p>
                )}

                {/* Register link */}
                <div className="mt-8 text-center text-xs sm:text-sm text-slate-500">
                    Belum punya akun?{" "}
                    <Link to="/register" className="font-semibold text-primary hover:underline hover:opacity-90">
                        Daftar
                    </Link>
                </div>
            </div>
        </div>
    );
}
