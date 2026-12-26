import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bell,
    ChevronDown,
    Globe,
    Languages,
    LoaderCircle,
    ShieldCheck,
    LogOut,
    Info,
    Smartphone,
} from "lucide-react";
import InstallAppControl from "../components/Molecules/InstallAppControl";
import ProfileCard from "../components/Organisms/ProfileCard";
import { useAuth } from "../hooks/useAuth";
import { useDisplaySettings } from "../hooks/useDisplaySettings";
import { CURRENCIES, formatRupiah, isCurrencyCode } from "../utils/format";
import type { Language } from "../i18n/dictionary";

const SETTINGS_KEY = "moneytracker-settings";

/**
 * Preferensi lokal di perangkat ini saja. Profil (nama, email,
 * foto) TIDAK lagi disimpan di sini; sumber kebenarannya backend
 * lewat ProfileCard. Key lama `name`/`email` dari versi sebelumnya
 * diabaikan saat dibaca dan hilang saat preferensi berikutnya
 * disimpan, karena yang ditulis hanya tiga preferensi ini.
 */
interface StoredSettings {
    budgetReminder: boolean;
    weeklySummary: boolean;
    transactionAlerts: boolean;
}

const DEFAULT_SETTINGS: StoredSettings = {
    budgetReminder: true,
    weeklySummary: true,
    transactionAlerts: false,
};

const loadSettings = (): StoredSettings => {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        const parsed = JSON.parse(raw) as Partial<StoredSettings>;
        return {
            budgetReminder: parsed.budgetReminder ?? DEFAULT_SETTINGS.budgetReminder,
            weeklySummary: parsed.weeklySummary ?? DEFAULT_SETTINGS.weeklySummary,
            transactionAlerts:
                parsed.transactionAlerts ?? DEFAULT_SETTINGS.transactionAlerts,
        };
    } catch {
        return DEFAULT_SETTINGS;
    }
};

const SectionCard = ({ title, description, icon: Icon, children }: {
    title: string;
    description: string;
    icon: typeof Bell;
    children: ReactNode;
}) => (
    <section className="rounded-xl border border-slate-100/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0ECFC] text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
                <h2 className="text-base font-bold font-heading text-gray-900 sm:text-lg">{title}</h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{description}</p>
            </div>
        </div>
        <div className="mt-5 space-y-4">{children}</div>
    </section>
);

const ToggleRow = ({ label, description, checked, onChange }: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (next: boolean) => void;
}) => (
    <div className="flex min-h-11 items-center justify-between gap-4">
        <div className="min-w-0">
            <p className="text-sm font-medium text-slate-800">{label}</p>
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        </div>
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className="relative h-11 w-12 shrink-0 cursor-pointer rounded-full"
        >
            {/* Target sentuh 44px, rel visual tetap 28px di tengah. */}
            <span
                aria-hidden="true"
                className={`absolute top-1/2 left-0 h-7 w-12 -translate-y-1/2 rounded-full transition-colors ${
                    checked ? "bg-primary" : "bg-slate-200"
                }`}
            >
                <span
                    className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ease-out motion-reduce:transition-none ${
                        checked ? "translate-x-5" : "translate-x-0"
                    }`}
                />
            </span>
        </button>
    </div>
);


const SelectRow = ({ icon: Icon, label, description, selectLabel, value, disabled, onChange, children }: {
    icon: typeof Globe;
    label: string;
    description: string;
    selectLabel: string;
    value: string;
    disabled: boolean;
    onChange: (next: string) => void;
    children: ReactNode;
}) => (
    <div className="flex min-h-11 flex-col gap-2 border-t border-slate-100 pt-4 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between min-[480px]:gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
            <Icon size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
            <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800">{label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            </div>
        </div>
        <div className="relative min-w-0 shrink-0 min-[480px]:max-w-[58%]">
            <select
                value={value}
                disabled={disabled}
                aria-label={selectLabel}
                onChange={(e) => onChange(e.target.value)}
                className="min-h-11 w-full cursor-pointer appearance-none truncate rounded-xl border border-slate-200/80 bg-white py-2.5 pr-8 pl-3 text-sm font-medium text-gray-700 transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
                {children}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
        </div>
    </div>
);

const Settings = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const {
        t,
        locale,
        currency,
        rateInfo,
        language,
        isLoading: displayLoading,
        isSavingCurrency,
        isSavingLanguage,
        currencyError,
        languageError,
        setCurrency,
        setLanguage,
        reload,
    } = useDisplaySettings();
    const [settings, setSettings] = useState<StoredSettings>(loadSettings);
    const [savedField, setSavedField] = useState<"currency" | "language" | null>(null);

    const handleCurrencyChange = async (next: string) => {
        if (!isCurrencyCode(next)) return;
        setSavedField(null);
        if (await setCurrency(next)) setSavedField("currency");
    };

    const handleLanguageChange = async (next: string) => {
        setSavedField(null);
        if (await setLanguage(next as Language)) setSavedField("language");
    };

    const rateDateLabel = rateInfo
        ? new Date(`${rateInfo.date}T00:00:00`).toLocaleDateString(locale, {
              day: "numeric",
              month: "short",
              year: "numeric",
          })
        : null;
    const currencyErrorText =
        currencyError === "rate"
            ? t("settings.rateFailed")
            : currencyError === "save"
              ? t("settings.currencySaveFailed")
              : currencyError === "load"
                ? t("settings.loadFailed")
                : null;

    const persist = (next: StoredSettings) => {
        setSettings(next);
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        } catch {
            // Penyimpanan lokal tidak tersedia; pengaturan tetap berlaku selama halaman ini dibuka.
        }
    };

    return (
        <div className="mx-auto w-full max-w-3xl space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold font-heading text-gray-900 sm:text-3xl">{t("settings.title")}</h1>
                <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
                    {t("settings.subtitle")}
                </p>
            </div>

            {/* Profil dari backend */}
            <ProfileCard />

            {/* Preferensi */}
            <SectionCard
                title={t("settings.preferences")}
                description={t("settings.preferencesNote")}
                icon={Bell}
            >
                <ToggleRow
                    label={t("settings.budgetReminder")}
                    description={t("settings.budgetReminderNote")}
                    checked={settings.budgetReminder}
                    onChange={(next) => persist({ ...settings, budgetReminder: next })}
                />
                <ToggleRow
                    label={t("settings.weeklySummary")}
                    description={t("settings.weeklySummaryNote")}
                    checked={settings.weeklySummary}
                    onChange={(next) => persist({ ...settings, weeklySummary: next })}
                />
                <ToggleRow
                    label={t("settings.txAlerts")}
                    description={t("settings.txAlertsNote")}
                    checked={settings.transactionAlerts}
                    onChange={(next) => persist({ ...settings, transactionAlerts: next })}
                />
                <SelectRow
                    icon={Globe}
                    label={t("settings.currency")}
                    description={t("settings.currencyNote")}
                    selectLabel={t("settings.currencySelectLabel")}
                    value={currency}
                    disabled={isSavingCurrency || displayLoading}
                    onChange={(next) => void handleCurrencyChange(next)}
                >
                    {CURRENCIES.map((item) => (
                        <option key={item.code} value={item.code}>
                            {item.code} · {language === "en" ? item.nameEn : item.name}
                        </option>
                    ))}
                </SelectRow>
                <div aria-live="polite" className="space-y-1">
                    {isSavingCurrency ? (
                        <p role="status" className="flex items-center gap-1.5 text-xs text-slate-500">
                            <LoaderCircle className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                            {t("settings.saving")}
                        </p>
                    ) : currencyErrorText !== null ? (
                        <p role="alert" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-rose-700">
                            <span>{currencyErrorText}</span>
                            <button
                                type="button"
                                onClick={reload}
                                className="flex min-h-11 cursor-pointer items-center rounded-lg px-2 font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                                {t("common.tryAgainLower")}
                            </button>
                        </p>
                    ) : currency !== "IDR" && rateInfo !== null && rateDateLabel !== null ? (
                        <p className="text-xs text-slate-500">
                            {t("settings.rateReference", {
                                code: currency,
                                amount: formatRupiah(1 / rateInfo.rate, locale),
                                date: rateDateLabel,
                                source: rateInfo.source,
                            })}
                            {savedField === "currency" ? ` · ${t("settings.saved")}` : ""}
                        </p>
                    ) : savedField === "currency" ? (
                        <p role="status" className="text-xs text-emerald-700">{t("settings.saved")}</p>
                    ) : displayLoading ? (
                        <p role="status" className="text-xs text-slate-500">{t("settings.rateLoading")}</p>
                    ) : null}
                </div>
                <SelectRow
                    icon={Languages}
                    label={t("settings.language")}
                    description={t("settings.languageNote")}
                    selectLabel={t("settings.languageSelectLabel")}
                    value={language}
                    disabled={isSavingLanguage}
                    onChange={(next) => void handleLanguageChange(next)}
                >
                    <option value="id">Bahasa Indonesia</option>
                    <option value="en">English</option>
                </SelectRow>
                <div aria-live="polite">
                    {isSavingLanguage ? (
                        <p role="status" className="flex items-center gap-1.5 text-xs text-slate-500">
                            <LoaderCircle className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                            {t("settings.saving")}
                        </p>
                    ) : languageError !== null ? (
                        <p role="alert" className="text-xs text-rose-700">
                            {t("settings.languageSaveFailed")}
                        </p>
                    ) : savedField === "language" ? (
                        <p role="status" className="text-xs text-emerald-700">{t("settings.saved")}</p>
                    ) : null}
                </div>
            </SectionCard>

            {/* Keamanan */}
            <SectionCard
                title={t("settings.security")}
                description={t("settings.securityNote")}
                icon={ShieldCheck}
            >
                <div className="border-t border-slate-100 pt-4">
                    <button
                        type="button"
                        onClick={async () => {
                            await logout();
                            navigate("/login", { replace: true });
                        }}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-danger/30 px-4 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-rose-50 cursor-pointer sm:w-auto"
                    >
                        <LogOut size={16} aria-hidden="true" />
                        {t("nav.logout")}
                    </button>
                </div>
            </SectionCard>

            {/* Aplikasi */}
            <SectionCard
                title={t("settings.app")}
                description={t("settings.appNote")}
                icon={Smartphone}
            >
                <InstallAppControl />
            </SectionCard>

            {/* Tentang */}
            <SectionCard
                title={t("settings.about")}
                description={t("settings.aboutNote")}
                icon={Info}
            >
                <div className="flex min-h-11 items-center justify-between gap-4">
                    <p className="text-sm font-medium text-slate-800">Money Tracker AI</p>
                    <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {t("settings.version")}
                    </span>
                </div>
                <p className="text-xs text-slate-500">
                    {t("settings.aboutText")}
                </p>
            </SectionCard>
        </div>
    );
};

export default Settings;
