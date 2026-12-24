/**
 * Tujuan redirect login Google.
 *
 * Backend (`controllers/auth_controller.go`, `GoogleCallback`)
 * mengarahkan ke sini: `/auth-callback?code=<kode sekali pakai>`
 * (64 hex huruf kecil, tanpa access token dan tanpa cookie refresh
 * di redirect). Halaman ini:
 * 1. membersihkan query dari URL secepatnya (sebelum paint, lewat
 *    `useLayoutEffect`) supaya kode tidak tertinggal di history,
 *    address bar, atau bocor lewat Referer/log;
 * 2. menukar kode sekali saja lewat `POST /auth/google/exchange`
 *    (backend membalas access token + cookie refresh HttpOnly);
 * 3. menyimpan access token di memori (pola login existing) dan
 *    menyinkronkan state `AuthContext` sebelum masuk Dashboard.
 *
 * Kode bersifat sekali pakai: penukaran didedup di level modul
 * (pola yang sama dengan boot refresh di `AuthContext`), jadi
 * double-effect React StrictMode atau remount tidak menukar kode
 * yang sama dua kali. Tujuan akhir tetap path internal "/"
 * (tidak ada parameter redirect yang dibaca dari URL).
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import LoginHero from "../components/Organisms/LoginHero";
import { useAuth } from "../hooks/useAuth";
import { mapAuthError } from "../lib/api/authErrors";
import { authApi } from "../lib/api/services";
import { setTokens } from "../lib/api/tokenStore";
import type { AuthTokens } from "../lib/api/types";

/** Format kode dari backend: tepat 64 karakter hex huruf kecil. */
const LOGIN_CODE_PATTERN = /^[0-9a-f]{64}$/;

const INVALID_CODE_MESSAGE =
    "Login Google gagal: kode masuk tidak valid atau sudah kedaluwarsa. Silakan coba masuk lagi.";

/**
 * Satu penukaran yang sedang/baru berjalan, dipakai bersama semua
 * pemanggil dengan kode yang sama. Sengaja tidak dibersihkan setelah
 * selesai: kode sekali pakai tidak boleh ditukar ulang, dan hasil
 * (sukses/gagal) yang sama adalah jawaban yang benar untuk
 * pemanggilan berikutnya di halaman ini.
 */
let exchangeCache: { code: string; promise: Promise<AuthTokens> } | null =
    null;

function exchangeOnce(code: string): Promise<AuthTokens> {
    if (exchangeCache?.code === code) return exchangeCache.promise;
    const promise = authApi.googleExchange(code);
    exchangeCache = { code, promise };
    return promise;
}

export default function AuthCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { syncSession } = useAuth();
    const startedRef = useRef(false);
    const alertRef = useRef<HTMLDivElement>(null);
    const [exchangeError, setExchangeError] = useState<string | null>(null);

    // Kode dibaca saat render; status "kode tidak ada/format salah"
    // diturunkan dari kondisi ini, bukan dari setState di effect.
    const code = searchParams.get("code");
    const codeIsValid = code !== null && LOGIN_CODE_PATTERN.test(code);
    const shownError = codeIsValid ? exchangeError : INVALID_CODE_MESSAGE;

    // Bersihkan URL sebelum paint dan sebelum request apa pun
    // berangkat dari halaman ini. Berlaku juga untuk query lama
    // (mis. link callback format lama) supaya tidak ada kredensial
    // yang tertinggal di address bar/history.
    useLayoutEffect(() => {
        if (window.location.search || window.location.hash) {
            window.history.replaceState(null, "", window.location.pathname);
        }
    }, []);

    useEffect(() => {
        if (startedRef.current || !codeIsValid || code === null) return;
        startedRef.current = true;
        let cancelled = false;
        exchangeOnce(code)
            .then((tokens) => {
                if (cancelled) return;
                if (
                    !tokens ||
                    typeof tokens.access_token !== "string" ||
                    tokens.access_token.length === 0
                ) {
                    setExchangeError(
                        "Login Google gagal: respons server tidak dikenali. Silakan coba masuk lagi.",
                    );
                    return;
                }
                setTokens(tokens);
                syncSession();
                navigate("/", { replace: true });
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                setExchangeError(mapAuthError(err));
            });
        return () => {
            cancelled = true;
            // Izinkan effect berikutnya (remount StrictMode) memasang
            // handler baru ke promise yang sama dari `exchangeOnce`,
            // tanpa menukar kode untuk kedua kalinya.
            startedRef.current = false;
        };
    }, [code, codeIsValid, navigate, syncSession]);

    // Pindahkan fokus ke pesan error supaya pengguna keyboard/screen
    // reader langsung tahu login gagal dan bisa lanjut ke tombol.
    useEffect(() => {
        if (shownError !== null) alertRef.current?.focus();
    }, [shownError]);

    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            <div className="hidden lg:flex lg:flex-1">
                <LoginHero />
            </div>
            <div className="flex-1 w-full min-w-0 lg:flex-[0.5] bg-white border border-slate-100 flex flex-col">
                <div className="flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-20">
                    <h1 className="mb-5 text-2xl sm:text-[26px] font-bold text-slate-900">
                        Masuk dengan Google
                    </h1>
                    {shownError !== null ? (
                        <>
                            <div
                                ref={alertRef}
                                role="alert"
                                tabIndex={-1}
                                className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium break-words"
                            >
                                {shownError}
                            </div>
                            <Link
                                to="/login"
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/25 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
                            >
                                Kembali ke Masuk
                            </Link>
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
