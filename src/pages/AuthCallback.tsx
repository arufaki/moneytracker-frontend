/**
 * Tujuan redirect login Google.
 *
 * Backend (`controllers/auth_controller.go`, `GoogleCallback`)
 * mengarahkan ke sini: `/auth-callback?access_token=...` (hanya
 * access token; refresh token diset backend sebagai cookie HttpOnly).
 * Halaman ini menyimpan access token di memori lalu mengganti URL
 * (replace) supaya token tidak tertinggal di history browser, dan
 * menyinkronkan state `AuthContext` sebelum masuk Dashboard.
 */
import { useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import LoginHero from "../components/Organisms/LoginHero";
import { useAuth } from "../hooks/useAuth";
import { setTokens } from "../lib/api/tokenStore";

export default function AuthCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { syncSession } = useAuth();
    const processedRef = useRef(false);

    // Token dibaca saat render; halaman error diturunkan dari kondisi
    // ini, bukan dari setState di dalam effect.
    const accessToken = searchParams.get("access_token");
    const hasTokens = Boolean(accessToken);

    useEffect(() => {
        if (processedRef.current || !hasTokens) return;
        processedRef.current = true;
        // Hapus token dari URL secepatnya, sebelum request apa pun
        // berangkat dari halaman ini, supaya tidak bocor lewat
        // Referer/history/log. Tujuan akhir tetap path internal "/"
        // (tidak ada parameter redirect yang dibaca dari URL).
        window.history.replaceState(null, "", "/auth-callback");
        setTokens({ access_token: accessToken as string });
        syncSession();
        navigate("/", { replace: true });
    }, [accessToken, hasTokens, navigate, syncSession]);

    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            <div className="hidden lg:flex lg:flex-1">
                <LoginHero />
            </div>
            <div className="flex-1 w-full lg:flex-[0.5] bg-white border border-slate-100 flex flex-col">
                <div className="flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-20">
                    {!hasTokens ? (
                        <>
                            <div role="alert" className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                                Login Google gagal: token tidak ditemukan. Silakan coba masuk lagi.
                            </div>
                            <div className="text-center text-xs sm:text-sm text-slate-500">
                                <Link to="/login" className="font-semibold text-primary hover:underline hover:opacity-90">
                                    Kembali ke Masuk
                                </Link>
                            </div>
                        </>
                    ) : (
                        <div role="status" aria-label="Memproses login Google" className="flex flex-col items-center gap-3">
                            <LoaderCircle className="h-8 w-8 motion-safe:animate-spin text-primary" aria-hidden="true" />
                            <p className="text-sm text-slate-500">Memproses login Google...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
