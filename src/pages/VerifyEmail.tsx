/**
 * Tujuan link verifikasi email.
 *
 * Backend mengirim link `{FRONTEND_URL}/verify?token=...`
 * (lihat `services/email_service.go`). Halaman ini memanggil backend
 * `GET /auth/verify?token=...` sekali, lalu menampilkan hasil:
 * sukses (lanjut masuk) atau gagal (link tidak valid/kedaluwarsa).
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import LoginHero from "../components/Organisms/LoginHero";
import { authApi } from "../lib/api/services";
import { mapAuthError } from "../lib/api/authErrors";
import { useDisplaySettings } from "../hooks/useDisplaySettings";

type VerifyStatus = "loading" | "success" | "error";

export default function VerifyEmail() {
    const { t } = useDisplaySettings();
    const [searchParams] = useSearchParams();
    const startedRef = useRef(false);
    const [status, setStatus] = useState<VerifyStatus>("loading");
    const [error, setError] = useState<string | null>(null);

    // Token dibaca saat render; status "tanpa token" diturunkan dari
    // kondisi ini, bukan dari setState di dalam effect.
    const token = searchParams.get("token");
    const shownStatus: VerifyStatus = token === null ? "error" : status;
    const shownError = token === null ? t("auth.verifyInvalid") : error;

    // Bersihkan token dari URL sebelum paint/request berangkat,
    // supaya tidak tertinggal di history/address bar. Token yang
    // sudah dibaca saat render tetap dipakai untuk verifikasi.
    useLayoutEffect(() => {
        if (window.location.search || window.location.hash) {
            window.history.replaceState(null, "", window.location.pathname);
        }
    }, []);

    useEffect(() => {
        if (startedRef.current || token === null) return;
        startedRef.current = true;
        void authApi
            .verifyEmail(token)
            .then(() => setStatus("success"))
            .catch((err: unknown) => {
                setError(mapAuthError(err));
                setStatus("error");
            });
    }, [token]);

    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            <div className="hidden lg:flex lg:flex-1">
                <LoginHero />
            </div>
            <div className="flex-1 w-full lg:flex-[0.5] bg-white border border-slate-100 flex flex-col">
                <div className="flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-20">
                    {shownStatus === "loading" && (
                        <div role="status" aria-label={t("auth.verifying")} className="flex flex-col items-center gap-3">
                            <LoaderCircle className="h-8 w-8 motion-safe:animate-spin text-primary" aria-hidden="true" />
                            <p className="text-sm text-slate-500">{t("auth.verifyingText")}</p>
                        </div>
                    )}
                    {shownStatus === "success" && (
                        <>
                            <div role="status" className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                                {t("auth.verified")}
                            </div>
                            <Link
                                to="/login"
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/25 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
                            >
                                {t("auth.signIn")}
                            </Link>
                        </>
                    )}
                    {shownStatus === "error" && (
                        <>
                            <div role="alert" className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                                {shownError ?? t("auth.verifyFailed")}
                            </div>
                            <div className="text-center text-xs sm:text-sm text-slate-500">
                                <Link to="/login" className="font-semibold text-primary hover:underline hover:opacity-90">
                                    {t("auth.backToSignIn")}
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
