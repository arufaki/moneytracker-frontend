import { useEffect, useRef, useState } from "react";
import {
    BadgeCheck,
    Camera,
    Check,
    LoaderCircle,
    Mail,
    Trash2,
    TriangleAlert,
    User,
} from "lucide-react";
import AuthField from "../../Molecules/AuthField";
import ConfirmDialog from "../ConfirmDialog";
import { useApi } from "../../../hooks/useApi";
import { ApiError } from "../../../lib/api/client";
import { queryCache } from "../../../lib/api/queryCache";
import { profileApi } from "../../../lib/api/services";
import type { Profile } from "../../../lib/api/types";
import { prepareAvatarFile, profileInitials } from "../../../utils/avatarImage";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";
import { translate } from "../../../i18n/dictionary";

const PROFILE_CACHE_KEY = "profile:me";
const NAME_MAX_LENGTH = 100;

type Status = { kind: "success" | "error"; text: string } | null;
type AvatarBusy = "processing" | "uploading" | "deleting" | null;

function errorText(error: unknown, fallback: string): string {
    return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Pesan error upload avatar. 503 berarti penyimpanan foto di
 * server belum dikonfigurasi; pesan Indonesia dari backend dipakai
 * apa adanya, kecuali bila client hanya punya pesan generik HTTP.
 */
function avatarUploadErrorText(error: unknown): string {
    if (error instanceof ApiError && error.status === 503) {
        return error.message.includes("HTTP")
            ? translate("profile.photoStorageMissing")
            : error.message;
    }
    return errorText(error, translate("profile.photoSaveFailed"));
}

function memberSinceLabel(
    createdAt: string,
    locale: string,
    template: (date: string) => string,
): string | null {
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return null;
    return template(
        date.toLocaleDateString(locale, { month: "long", year: "numeric" }),
    );
}

const StatusMessage = ({ status }: { status: Status }) => {
    if (status === null) return null;
    if (status.kind === "success") {
        return (
            <p
                role="status"
                className="flex items-center gap-1.5 text-sm font-medium text-emerald-700"
            >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                {status.text}
            </p>
        );
    }
    return (
        <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-relaxed text-rose-800"
        >
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{status.text}</span>
        </p>
    );
};

/**
 * Kartu Profil di Settings, sumber kebenarannya backend
 * (`/api/profile`), bukan localStorage. Nama bisa diubah, email
 * hanya tampil (dipakai login), foto bisa diganti/dihapus dengan
 * pratinjau sebelum disimpan.
 */
const ProfileCard = () => {
    const { t, locale } = useDisplaySettings();
    const {
        data: profile,
        isLoading,
        error,
        execute: refetchProfile,
        setData: setProfile,
    } = useApi<Profile>(() =>
        // Tanpa signal: promise cache dipakai bersama, tidak boleh
        // ikut batal saat satu mount dibersihkan (StrictMode/remount).
        queryCache.get(PROFILE_CACHE_KEY, () => profileApi.get()),
    );

    const [name, setName] = useState("");
    const [syncedName, setSyncedName] = useState<string | null>(null);
    if (profile !== null && syncedName !== profile.name) {
        // Isi field dari profil yang baru dimuat/disimpan, tanpa
        // menimpa ketikan user di antara keduanya (pola penyesuaian
        // state saat render, bukan setState di effect).
        setSyncedName(profile.name);
        setName(profile.name);
    }

    const [nameError, setNameError] = useState<string | undefined>(undefined);
    const [nameStatus, setNameStatus] = useState<Status>(null);
    const [isSavingName, setIsSavingName] = useState(false);

    const [pendingAvatar, setPendingAvatar] = useState<{
        file: File;
        url: string;
    } | null>(null);
    const [avatarStatus, setAvatarStatus] = useState<Status>(null);
    const [avatarBusy, setAvatarBusy] = useState<AvatarBusy>(null);
    const [brokenAvatarUrl, setBrokenAvatarUrl] = useState<string | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Object URL pratinjau dibersihkan saat diganti/dibatalkan/unmount.
    useEffect(() => {
        if (pendingAvatar === null) return undefined;
        const url = pendingAvatar.url;
        return () => URL.revokeObjectURL(url);
    }, [pendingAvatar]);

    const applyProfile = (next: Profile) => {
        setProfile(next);
        queryCache.set(PROFILE_CACHE_KEY, next);
    };

    const handleSaveName = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (trimmed.length === 0) {
            setNameError(t("profile.nameRequired"));
            return;
        }
        if (trimmed.length > NAME_MAX_LENGTH) {
            setNameError(t("profile.nameMax", { max: String(NAME_MAX_LENGTH) }));
            return;
        }
        setNameError(undefined);
        setNameStatus(null);
        setIsSavingName(true);
        try {
            applyProfile(await profileApi.updateName(trimmed));
            setNameStatus({ kind: "success", text: t("profile.saved") });
        } catch (err: unknown) {
            setNameStatus({
                kind: "error",
                text: errorText(err, t("profile.saveFailed")),
            });
        } finally {
            setIsSavingName(false);
        }
    };

    const handleSelectAvatar = async (file: File | undefined) => {
        if (!file) return;
        setAvatarStatus(null);
        setAvatarBusy("processing");
        try {
            const prepared = await prepareAvatarFile(file);
            setPendingAvatar({ file: prepared, url: URL.createObjectURL(prepared) });
        } catch (err: unknown) {
            setAvatarStatus({
                kind: "error",
                text: errorText(err, t("profile.photoProcessFailed")),
            });
        } finally {
            setAvatarBusy(null);
        }
    };

    const handleSaveAvatar = async () => {
        if (pendingAvatar === null) return;
        setAvatarStatus(null);
        setAvatarBusy("uploading");
        try {
            applyProfile(await profileApi.uploadAvatar(pendingAvatar.file));
            setPendingAvatar(null);
            setAvatarStatus({ kind: "success", text: t("profile.photoSaved") });
        } catch (err: unknown) {
            // Pratinjau dipertahankan supaya user bisa coba simpan lagi.
            setAvatarStatus({ kind: "error", text: avatarUploadErrorText(err) });
        } finally {
            setAvatarBusy(null);
        }
    };

    const handleDeleteAvatar = async () => {
        setDeleteError(null);
        setAvatarBusy("deleting");
        try {
            applyProfile(await profileApi.removeAvatar());
            setIsDeleteOpen(false);
            setAvatarStatus({ kind: "success", text: t("profile.photoDeleted") });
        } catch (err: unknown) {
            setDeleteError(errorText(err, t("profile.photoDeleteFailed")));
        } finally {
            setAvatarBusy(null);
        }
    };

    const displayAvatarUrl = pendingAvatar?.url ?? profile?.avatar_url ?? null;
    const showAvatarImage =
        displayAvatarUrl !== null && brokenAvatarUrl !== displayAvatarUrl;
    const isNameDirty = profile !== null && name.trim() !== profile.name;
    const memberSince = profile
        ? memberSinceLabel(profile.created_at, locale, (date) =>
              t("profile.memberSince", { date }),
          )
        : null;

    return (
        <section className="rounded-xl border border-slate-100/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0ECFC] text-primary">
                    <User className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <h2 className="text-base font-bold font-heading text-gray-900 sm:text-lg">
                        {t("profile.title")}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                        {t("profile.subtitle")}
                    </p>
                </div>
            </div>

            {isLoading && profile === null ? (
                <div
                    role="status"
                    aria-busy="true"
                    aria-label={t("profile.loading")}
                    className="mt-5 space-y-4"
                >
                    <div className="flex items-center gap-4">
                        <div className="h-20 w-20 shrink-0 motion-safe:animate-pulse rounded-full bg-slate-100" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <div className="h-4 w-2/5 motion-safe:animate-pulse rounded bg-slate-100" />
                            <div className="h-3 w-3/5 motion-safe:animate-pulse rounded bg-slate-100" />
                        </div>
                    </div>
                    <div className="h-[70px] motion-safe:animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-[70px] motion-safe:animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-11 w-36 motion-safe:animate-pulse rounded-xl bg-slate-100" />
                </div>
            ) : error !== null && profile === null ? (
                <div className="mt-5 space-y-3">
                    <p
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-relaxed text-rose-800"
                    >
                        <TriangleAlert
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">
                            {t("profile.loadFailed")} {error}
                        </span>
                    </p>
                    <button
                        type="button"
                        onClick={refetchProfile}
                        className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
                    >
                        {t("common.retry")}
                    </button>
                </div>
            ) : profile !== null ? (
                <div className="mt-5 space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="relative shrink-0">
                            {showAvatarImage ? (
                                <img
                                    src={displayAvatarUrl}
                                    alt={
                                        pendingAvatar
                                            ? t("profile.previewAlt")
                                            : t("profile.photoAlt", { name: profile.name })
                                    }
                                    width={80}
                                    height={80}
                                    onError={() =>
                                        setBrokenAvatarUrl(displayAvatarUrl)
                                    }
                                    className="h-20 w-20 rounded-full object-cover"
                                />
                            ) : (
                                <div
                                    aria-hidden="true"
                                    className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold font-heading text-white"
                                >
                                    {profileInitials(profile.name)}
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={avatarBusy !== null}
                                aria-label={
                                    profile.avatar_url
                                        ? t("profile.changePhoto")
                                        : t("profile.addPhoto")
                                }
                                title={
                                    profile.avatar_url
                                        ? t("profile.changePhoto")
                                        : t("profile.addPhoto")
                                }
                                className="absolute -right-2 -bottom-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-primary shadow-md transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {avatarBusy === "processing" ? (
                                    <LoaderCircle
                                        className="h-5 w-5 motion-safe:animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Camera className="h-5 w-5" aria-hidden="true" />
                                )}
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                tabIndex={-1}
                                aria-hidden="true"
                                className="sr-only"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    // Kosongkan supaya file yang sama bisa
                                    // dipilih lagi setelah batal/gagal.
                                    e.target.value = "";
                                    void handleSelectAvatar(file);
                                }}
                            />
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-base font-semibold text-slate-800">
                                {profile.name}
                            </p>
                            <p className="truncate text-sm text-slate-500">
                                {profile.email}
                            </p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                                {profile.is_verified && (
                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                        <BadgeCheck
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                        {t("profile.emailVerified")}
                                    </span>
                                )}
                                {memberSince && <span>{memberSince}</span>}
                            </p>
                        </div>
                    </div>

                    {avatarBusy === "processing" && (
                        <p role="status" className="text-sm text-slate-500">
                            {t("profile.preparingPhoto")}
                        </p>
                    )}

                    {pendingAvatar !== null && (
                        <div className="space-y-2">
                            <p role="status" className="text-sm text-slate-600">
                                {t("profile.previewNote")}
                            </p>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => void handleSaveAvatar()}
                                    disabled={avatarBusy !== null}
                                    aria-busy={avatarBusy === "uploading"}
                                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                                >
                                    {avatarBusy === "uploading" && (
                                        <LoaderCircle
                                            className="h-4 w-4 motion-safe:animate-spin"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {avatarBusy === "uploading"
                                        ? t("profile.uploadingPhoto")
                                        : t("profile.savePhoto")}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPendingAvatar(null);
                                        setAvatarStatus(null);
                                    }}
                                    disabled={avatarBusy !== null}
                                    className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                                >
                                    {t("common.cancel")}
                                </button>
                            </div>
                        </div>
                    )}

                    {profile.avatar_url !== null && pendingAvatar === null && (
                        <button
                            type="button"
                            onClick={() => {
                                setDeleteError(null);
                                setIsDeleteOpen(true);
                            }}
                            disabled={avatarBusy !== null}
                            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            {t("profile.deletePhoto")}
                        </button>
                    )}

                    <StatusMessage status={avatarStatus} />

                    <form onSubmit={handleSaveName} noValidate className="space-y-4">
                        <AuthField
                            id="settings-name"
                            label={t("profile.fullName")}
                            type="text"
                            value={name}
                            onChange={(value) => {
                                setName(value);
                                setNameStatus(null);
                                if (nameError) setNameError(undefined);
                            }}
                            placeholder={t("profile.fullNamePlaceholder")}
                            autoComplete="name"
                            maxLength={NAME_MAX_LENGTH}
                            disabled={isSavingName}
                            icon={<User size={18} aria-hidden="true" />}
                            error={nameError}
                        />

                        <AuthField
                            id="settings-email"
                            label="Email"
                            type="email"
                            value={profile.email}
                            onChange={() => undefined}
                            placeholder={t("auth.emailPlaceholder")}
                            autoComplete="email"
                            readOnly
                            hint={t("profile.emailHint")}
                            icon={<Mail size={18} aria-hidden="true" />}
                        />

                        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                            <button
                                type="submit"
                                disabled={!isNameDirty || isSavingName}
                                aria-busy={isSavingName}
                                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                            >
                                {isSavingName && (
                                    <LoaderCircle
                                        className="h-4 w-4 motion-safe:animate-spin"
                                        aria-hidden="true"
                                    />
                                )}
                                {isSavingName ? t("common.saving") : t("profile.saveProfile")}
                            </button>
                        </div>
                        <StatusMessage status={nameStatus} />
                    </form>

                    <ConfirmDialog
                        open={isDeleteOpen}
                        title={t("profile.deletePhotoTitle")}
                        description={t("profile.deletePhotoDesc")}
                        confirmLabel={t("profile.deletePhotoConfirm")}
                        busyLabel={t("profile.deleting")}
                        isBusy={avatarBusy === "deleting"}
                        error={deleteError}
                        onClose={() => setIsDeleteOpen(false)}
                        onConfirm={() => void handleDeleteAvatar()}
                    />
                </div>
            ) : null}
        </section>
    );
};

export default ProfileCard;
