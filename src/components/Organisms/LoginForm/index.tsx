import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, ArrowRight } from "lucide-react";
import logoSvg from "../../../assets/icons/logo.svg";
import AuthField from "../../Molecules/AuthField";
import PasswordField from "../../Molecules/PasswordField";
import { usePasswordVisibility } from "../../../hooks/usePasswordVisibility";
import { useAuth } from "../../../hooks/useAuth";
import { authApi } from "../../../lib/api/services";
import { mapAuthError } from "../../../lib/api/authErrors";
import { EMAIL_PATTERN } from "../../../utils/validation";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

type FieldErrors = Partial<Record<"email" | "password", string>>;

/** State navigasi: `from` (dari ProtectedRoute) dan `registered` (dari RegisterForm). */
interface LoginLocationState {
    from?: { pathname?: string };
    registered?: boolean;
    email?: string;
}

export default function LoginForm() {
    const { t } = useDisplaySettings();
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const locationState = location.state as LoginLocationState | null;
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const { showPassword, toggleShowPassword } = usePasswordVisibility();
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState<string | null>(null);
    const [forgotNote, setForgotNote] = useState(false);

    const validate = (): FieldErrors => {
        const next: FieldErrors = {};

        if (!email.trim()) {
            next.email = t("auth.emailRequired");
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            next.email = t("auth.emailInvalid");
        }

        if (!password) {
            next.password = t("auth.passwordRequired");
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
            await login(email.trim(), password);
            const fromPath = locationState?.from?.pathname ?? "/";
            navigate(fromPath, { replace: true });
        } catch (err: unknown) {
            setError(mapAuthError(err));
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
                    <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900">{t("auth.welcomeBack")}</h2>
                    <p className="text-xs sm:text-sm text-slate-500">{t("auth.signInSubtitle")}</p>
                </div>

                {/* Error Alert */}
                {error && (
                    <div role="alert" className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                        {error}
                    </div>
                )}

                {/* Notifikasi setelah daftar: verifikasi email dulu sebelum masuk */}
                {locationState?.registered && !error && (
                    <div role="status" className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                        {t("auth.registeredNote", { email: locationState.email ? ` ${locationState.email}` : "" })}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <AuthField
                        id="login-email"
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(value) => {
                            setEmail(value);
                            clearFieldError("email");
                        }}
                        placeholder={t("auth.emailPlaceholder")}
                        autoComplete="email"
                        icon={<Mail size={18} strokeWidth={1.8} aria-hidden="true" />}
                        error={errors.email}
                    />

                    <PasswordField
                        id="login-password"
                        label="Password"
                        value={password}
                        onChange={(value) => {
                            setPassword(value);
                            clearFieldError("password");
                        }}
                        placeholder={t("auth.passwordPlaceholder")}
                        autoComplete="current-password"
                        error={errors.password}
                        showPassword={showPassword}
                        onToggleShowPassword={toggleShowPassword}
                        labelExtra={
                            <button
                                type="button"
                                onClick={() => setForgotNote((prev) => !prev)}
                                aria-expanded={forgotNote}
                                className="min-h-11 px-1 text-xs font-medium text-primary hover:underline hover:opacity-90 cursor-pointer"
                            >
                                {t("auth.forgotPassword")}
                            </button>
                        }
                        hint={
                            forgotNote && (
                                <p role="status" className="text-xs text-slate-500">
                                    {t("auth.resetComingSoon")}
                                </p>
                            )
                        }
                    />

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
                            {t("auth.rememberMe")}
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/25 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span>{isLoading ? t("auth.processing") : t("auth.signIn")}</span>
                        {!isLoading && <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />}
                    </button>
                </form>

                {/* Divider */}
                <div className="relative my-6 flex items-center justify-center">
                    <div className="w-full border-t border-slate-200"></div>
                    <span className="absolute bg-white px-3 text-xs text-slate-400">{t("auth.or")}</span>
                </div>

                {/* Google Auth Button */}
                <button
                    type="button"
                    onClick={() => {
                        window.location.href = authApi.googleAuthUrl();
                    }}
                    className="w-full flex min-h-11 items-center justify-center gap-3 py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>{t("auth.continueGoogle")}</span>
                </button>

                {/* Register link */}
                <div className="mt-8 text-center text-xs sm:text-sm text-slate-500">
                    {t("auth.noAccount")}{" "}
                    <Link to="/register" className="font-semibold text-primary hover:underline hover:opacity-90">
                        {t("auth.register")}
                    </Link>
                </div>
            </div>
        </div>
    );
}
