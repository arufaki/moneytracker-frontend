import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!email.trim() || !password) {
            setError("Email dan password wajib diisi.");
            return;
        }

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
        <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-4 sm:p-6 lg:p-12 font-sans">
            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                {/* Kolom Kiri: Branding & Hero */}
                <div className="flex flex-col justify-center space-y-8">
                    {/* Brand header */}
                    <div className="flex items-center gap-3">
                        <img src="/icons/logo.svg" alt="Money Tracker AI Logo" className="w-9 h-9 object-contain" />
                        <span className="text-xl font-bold tracking-tight text-slate-900 font-heading">
                            Money Tracker AI
                        </span>
                    </div>

                    {/* Headline section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <span className="h-0.5 w-6 bg-primary rounded-full inline-block"></span>
                            <span className="text-xs uppercase tracking-widest font-semibold text-slate-500">
                                KEUANGAN LEBIH TERKONTROL
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.15]">
                            Kelola keuanganmu <br />
                            dengan <span className="text-primary font-bold">lebih mudah</span>
                        </h1>

                        <p className="text-sm sm:text-base text-slate-500 max-w-md leading-relaxed">
                            Catat transaksi, pantau saldo, dan pahami pengeluaran dalam satu tempat.
                        </p>
                    </div>

                    {/* Hero Graphic / Banner */}
                    <div className="w-full max-w-lg pt-2">
                        <img
                            src="/icons/hero-banner.svg"
                            alt="Preview Dashboard Money Tracker AI"
                            className="w-full h-auto drop-shadow-sm select-none"
                        />
                    </div>
                </div>

                {/* Kolom Kanan: Form Login */}
                <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto">
                    {/* Card container */}
                    <div className="w-full bg-white/70 backdrop-blur-xs rounded-3xl p-8 sm:p-10 shadow-[0_4px_30px_rgba(138,107,224,0.06)] border border-slate-100">
                        {/* Logo Icon */}
                        <div className="flex justify-center mb-6">
                            <img src="/icons/logo.svg" alt="Money Tracker AI" className="w-12 h-12 object-contain" />
                        </div>

                        {/* Heading */}
                        <div className="text-center mb-8 space-y-1.5">
                            <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900">
                                Selamat datang kembali
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500">
                                Masuk ke akun Money Tracker AI
                            </p>
                        </div>

                        {/* Error Alert */}
                        {error && (
                            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email Field */}
                            <div className="space-y-1.5">
                                <label className="block text-xs sm:text-sm font-medium text-slate-700">
                                    Email
                                </label>
                                <div className="relative flex items-center">
                                    <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                        <Mail size={18} strokeWidth={1.8} />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="nama@email.com"
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Password Field */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs sm:text-sm font-medium text-slate-700">
                                        Password
                                    </label>
                                    <Link
                                        to="#"
                                        className="text-xs font-medium text-primary hover:underline hover:opacity-90"
                                    >
                                        Lupa password?
                                    </Link>
                                </div>
                                <div className="relative flex items-center">
                                    <div className="absolute left-3.5 pointer-events-none text-slate-400">
                                        <Lock size={18} strokeWidth={1.8} />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Masukkan password"
                                        required
                                        className="w-full pl-10 pr-11 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                                        className="absolute right-3.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                                    </button>
                                </div>
                            </div>

                            {/* Remember Me */}
                            <div className="flex items-center gap-2">
                                <input
                                    id="remember-me"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/30 accent-primary cursor-pointer"
                                />
                                <label
                                    htmlFor="remember-me"
                                    className="text-xs sm:text-sm text-slate-600 select-none cursor-pointer"
                                >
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
                                {!isLoading && <ArrowRight size={16} strokeWidth={2.2} />}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="relative my-6 flex items-center justify-center">
                            <div className="w-full border-t border-slate-200"></div>
                            <span className="absolute bg-white px-3 text-xs text-slate-400">
                                atau
                            </span>
                        </div>

                        {/* Google Auth Button */}
                        <button
                            type="button"
                            onClick={() => {
                                // Google Auth belum diintegrasikan di backend
                                alert("Fitur Lanjutkan dengan Google segera hadir.");
                            }}
                            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24">
                                <path
                                    fill="#4285F4"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                />
                                <path
                                    fill="#EA4335"
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                />
                            </svg>
                            <span>Lanjutkan dengan Google</span>
                        </button>

                        {/* Register link */}
                        <div className="mt-8 text-center text-xs sm:text-sm text-slate-500">
                            Belum punya akun?{" "}
                            <Link to="#" className="font-semibold text-primary hover:underline hover:opacity-90">
                                Daftar
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
