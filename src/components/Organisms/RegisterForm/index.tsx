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
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

type FieldErrors = Partial<Record<"email" | "name" | "password", string>>;

export default function RegisterForm() {
    const { t } = useDisplaySettings();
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
            next.email = t("auth.emailRequired");
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            next.email = t("auth.emailInvalid");
        }

        if (!name.trim()) {
            next.name = t("auth.nameRequired");
        }

        if (!password) {
            next.password = t("auth.passwordRequired");
        } else if (password.length < 8) {
            next.password = t("auth.passwordMin");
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
                    <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900">{t("auth.createAccount")}</h2>
                    <p className="text-xs sm:text-sm text-slate-500">{t("auth.registerSubtitle")}</p>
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
                        placeholder={t("auth.emailPlaceholder")}
                        autoComplete="email"
                        icon={<Mail size={18} strokeWidth={1.8} />}
                        error={errors.email}
                    />

                    <AuthField
                        id="register-name"
                        label={t("profile.fullName")}
                        type="text"
                        value={name}
                        onChange={(value) => {
                            setName(value);
                            clearFieldError("name");
                        }}
                        placeholder={t("auth.namePlaceholder")}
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
                        placeholder={t("auth.passwordMinPlaceholder")}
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
                        <span>{isLoading ? t("auth.processing") : t("auth.register")}</span>
                        {!isLoading && <ArrowRight size={16} strokeWidth={2.2} />}
                    </button>
                </form>

                {/* Login link */}
                <div className="mt-8 text-center text-xs sm:text-sm text-slate-500">
                    {t("auth.haveAccount")}{" "}
                    <Link to="/login" className="font-semibold text-primary hover:underline hover:opacity-90">
                        {t("auth.signIn")}
                    </Link>
                </div>
            </div>
        </div>
    );
}
