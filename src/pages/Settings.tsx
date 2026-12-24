import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bell,
    Globe,
    ShieldCheck,
    LogOut,
    Info,
    Smartphone,
} from "lucide-react";
import InstallAppControl from "../components/Molecules/InstallAppControl";
import ProfileCard from "../components/Organisms/ProfileCard";
import { useAuth } from "../hooks/useAuth";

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

const Settings = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [settings, setSettings] = useState<StoredSettings>(loadSettings);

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
                <h1 className="text-2xl font-bold font-heading text-gray-900 sm:text-3xl">Settings</h1>
                <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
                    Atur profil, preferensi, dan keamanan akunmu
                </p>
            </div>

            {/* Profil dari backend */}
            <ProfileCard />

            {/* Preferensi */}
            <SectionCard
                title="Preferensi"
                description="Notifikasi dan tampilan. Pengaturan tersimpan di perangkat ini."
                icon={Bell}
            >
                <ToggleRow
                    label="Pengingat budget"
                    description="Beri tahu saat pengeluaran mendekati batas budget."
                    checked={settings.budgetReminder}
                    onChange={(next) => persist({ ...settings, budgetReminder: next })}
                />
                <ToggleRow
                    label="Ringkasan mingguan"
                    description="Kirim ringkasan pemasukan dan pengeluaran setiap minggu."
                    checked={settings.weeklySummary}
                    onChange={(next) => persist({ ...settings, weeklySummary: next })}
                />
                <ToggleRow
                    label="Notifikasi transaksi baru"
                    description="Beri tahu setiap ada transaksi baru yang tercatat."
                    checked={settings.transactionAlerts}
                    onChange={(next) => persist({ ...settings, transactionAlerts: next })}
                />
                <div className="flex min-h-11 items-center justify-between gap-4 border-t border-slate-100 pt-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <Globe size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800">Mata uang</p>
                            <p className="mt-0.5 text-xs text-slate-500">Mata uang lain menyusul.</p>
                        </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        Rupiah (IDR)
                    </span>
                </div>
            </SectionCard>

            {/* Keamanan */}
            <SectionCard
                title="Keamanan"
                description="Keluar dari akun."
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
                        Keluar
                    </button>
                </div>
            </SectionCard>

            {/* Aplikasi */}
            <SectionCard
                title="Aplikasi"
                description="Akses MoneyTracker langsung dari layar utama perangkatmu."
                icon={Smartphone}
            >
                <InstallAppControl />
            </SectionCard>

            {/* Tentang */}
            <SectionCard
                title="Tentang"
                description="Informasi aplikasi."
                icon={Info}
            >
                <div className="flex min-h-11 items-center justify-between gap-4">
                    <p className="text-sm font-medium text-slate-800">Money Tracker AI</p>
                    <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        Versi 1.0.0
                    </span>
                </div>
                <p className="text-xs text-slate-500">
                    Catat transaksi, pantau saldo, dan pahami pengeluaran dalam satu tempat.
                </p>
            </SectionCard>
        </div>
    );
};

export default Settings;
