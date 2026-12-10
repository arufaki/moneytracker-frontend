import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Bell,
    Globe,
    ShieldCheck,
    LogOut,
    Info,
} from "lucide-react";

const SETTINGS_KEY = "moneytracker-settings";

interface StoredSettings {
    name: string;
    email: string;
    budgetReminder: boolean;
    weeklySummary: boolean;
    transactionAlerts: boolean;
}

const DEFAULT_SETTINGS: StoredSettings = {
    name: "",
    email: "",
    budgetReminder: true,
    weeklySummary: true,
    transactionAlerts: false,
};

const loadSettings = (): StoredSettings => {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<StoredSettings>) };
    } catch {
        return DEFAULT_SETTINGS;
    }
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SectionCard = ({ title, description, icon: Icon, children }: {
    title: string;
    description: string;
    icon: typeof User;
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
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors cursor-pointer ${
                checked ? "bg-primary" : "bg-slate-200"
            }`}
        >
            <span
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                    checked ? "left-[22px]" : "left-0.5"
                }`}
            />
        </button>
    </div>
);

const Settings = () => {
    const navigate = useNavigate();
    const [settings, setSettings] = useState<StoredSettings>(loadSettings);
    const [name, setName] = useState(settings.name);
    const [email, setEmail] = useState(settings.email);
    const [profileErrors, setProfileErrors] = useState<{ name?: string; email?: string }>({});
    const [profileNote, setProfileNote] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
    const [passwordNote, setPasswordNote] = useState(false);

    const persist = (next: StoredSettings) => {
        setSettings(next);
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        } catch {
            // Penyimpanan lokal tidak tersedia; pengaturan tetap berlaku selama halaman ini dibuka.
        }
    };

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        const next: { name?: string; email?: string } = {};
        if (!name.trim()) next.name = "Nama wajib diisi.";
        if (!email.trim()) {
            next.email = "Email wajib diisi.";
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            next.email = "Format email tidak valid.";
        }
        setProfileErrors(next);
        if (Object.keys(next).length > 0) return;
        persist({ ...settings, name: name.trim(), email: email.trim() });
        setProfileNote(true);
    };

    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        const next: { current?: string; next?: string; confirm?: string } = {};
        if (!currentPassword) next.current = "Password saat ini wajib diisi.";
        if (!newPassword) {
            next.next = "Password baru wajib diisi.";
        } else if (newPassword.length < 8) {
            next.next = "Password baru minimal 8 karakter.";
        }
        if (!confirmPassword) {
            next.confirm = "Konfirmasi password wajib diisi.";
        } else if (newPassword && confirmPassword !== newPassword) {
            next.confirm = "Konfirmasi password tidak cocok.";
        }
        setPasswordErrors(next);
        if (Object.keys(next).length > 0) return;
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordNote(true);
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

            {/* Profil */}
            <SectionCard
                title="Profil"
                description="Nama dan email yang tampil di aplikasi."
                icon={User}
            >
                <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
                        {name.trim() ? name.trim().charAt(0).toUpperCase() : <User className="h-6 w-6" aria-hidden="true" />}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">{name.trim() || "Belum ada nama"}</p>
                        <p className="truncate text-xs text-slate-500">{email.trim() || "Belum ada email"}</p>
                    </div>
                </div>

                <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="settings-name" className="block text-xs font-medium text-slate-700 sm:text-sm">
                            Nama Lengkap
                        </label>
                        <div className="relative flex items-center">
                            <User size={18} className="pointer-events-none absolute left-3.5 text-slate-400" aria-hidden="true" />
                            <input
                                id="settings-name"
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setProfileNote(false);
                                    if (profileErrors.name) setProfileErrors((prev) => ({ ...prev, name: undefined }));
                                }}
                                placeholder="Nama lengkap"
                                autoComplete="name"
                                aria-invalid={Boolean(profileErrors.name)}
                                aria-describedby={profileErrors.name ? "settings-name-error" : undefined}
                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        {profileErrors.name && (
                            <p id="settings-name-error" className="text-xs text-rose-600">{profileErrors.name}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="settings-email" className="block text-xs font-medium text-slate-700 sm:text-sm">
                            Email
                        </label>
                        <div className="relative flex items-center">
                            <Mail size={18} className="pointer-events-none absolute left-3.5 text-slate-400" aria-hidden="true" />
                            <input
                                id="settings-email"
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setProfileNote(false);
                                    if (profileErrors.email) setProfileErrors((prev) => ({ ...prev, email: undefined }));
                                }}
                                placeholder="nama@email.com"
                                autoComplete="email"
                                aria-invalid={Boolean(profileErrors.email)}
                                aria-describedby={profileErrors.email ? "settings-email-error" : undefined}
                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        {profileErrors.email && (
                            <p id="settings-email-error" className="text-xs text-rose-600">{profileErrors.email}</p>
                        )}
                    </div>

                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                        <button
                            type="submit"
                            className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
                        >
                            Simpan Profil
                        </button>
                        {profileNote && (
                            <p role="status" className="text-center text-xs text-secondary sm:text-left">
                                Profil tersimpan di perangkat ini.
                            </p>
                        )}
                    </div>
                </form>
            </SectionCard>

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
                description="Ubah password dan keluar dari akun."
                icon={ShieldCheck}
            >
                <form onSubmit={handleChangePassword} noValidate className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="settings-current-password" className="block text-xs font-medium text-slate-700 sm:text-sm">
                            Password Saat Ini
                        </label>
                        <div className="relative flex items-center">
                            <Lock size={18} className="pointer-events-none absolute left-3.5 text-slate-400" aria-hidden="true" />
                            <input
                                id="settings-current-password"
                                type={showPasswords ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) => {
                                    setCurrentPassword(e.target.value);
                                    setPasswordNote(false);
                                    if (passwordErrors.current) setPasswordErrors((prev) => ({ ...prev, current: undefined }));
                                }}
                                placeholder="Masukkan password saat ini"
                                autoComplete="current-password"
                                aria-invalid={Boolean(passwordErrors.current)}
                                aria-describedby={passwordErrors.current ? "settings-current-password-error" : undefined}
                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => !prev)}
                                aria-label={showPasswords ? "Sembunyikan password" : "Tampilkan password"}
                                className="absolute right-1 flex h-11 w-11 items-center justify-center text-slate-400 transition-colors hover:text-slate-600 cursor-pointer"
                            >
                                {showPasswords ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                            </button>
                        </div>
                        {passwordErrors.current && (
                            <p id="settings-current-password-error" className="text-xs text-rose-600">{passwordErrors.current}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <label htmlFor="settings-new-password" className="block text-xs font-medium text-slate-700 sm:text-sm">
                                Password Baru
                            </label>
                            <input
                                id="settings-new-password"
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => {
                                    setNewPassword(e.target.value);
                                    setPasswordNote(false);
                                    if (passwordErrors.next) setPasswordErrors((prev) => ({ ...prev, next: undefined }));
                                }}
                                placeholder="Minimal 8 karakter"
                                autoComplete="new-password"
                                aria-invalid={Boolean(passwordErrors.next)}
                                aria-describedby={passwordErrors.next ? "settings-new-password-error" : undefined}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                            {passwordErrors.next && (
                                <p id="settings-new-password-error" className="text-xs text-rose-600">{passwordErrors.next}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="settings-confirm-password" className="block text-xs font-medium text-slate-700 sm:text-sm">
                                Konfirmasi Password Baru
                            </label>
                            <input
                                id="settings-confirm-password"
                                type={showPasswords ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    setPasswordNote(false);
                                    if (passwordErrors.confirm) setPasswordErrors((prev) => ({ ...prev, confirm: undefined }));
                                }}
                                placeholder="Ulangi password baru"
                                autoComplete="new-password"
                                aria-invalid={Boolean(passwordErrors.confirm)}
                                aria-describedby={passwordErrors.confirm ? "settings-confirm-password-error" : undefined}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                            {passwordErrors.confirm && (
                                <p id="settings-confirm-password-error" className="text-xs text-rose-600">{passwordErrors.confirm}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                        <button
                            type="submit"
                            className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
                        >
                            Ubah Password
                        </button>
                        {passwordNote && (
                            <p role="status" className="text-center text-xs text-slate-500 sm:text-left">
                                Ini simulasi saja: password belum benar-benar diubah. Pengubahan sungguhan menyusul di Fase 2.
                            </p>
                        )}
                    </div>
                </form>

                <div className="border-t border-slate-100 pt-4">
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-danger/30 px-4 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-rose-50 cursor-pointer sm:w-auto"
                    >
                        <LogOut size={16} aria-hidden="true" />
                        Keluar
                    </button>
                </div>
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
