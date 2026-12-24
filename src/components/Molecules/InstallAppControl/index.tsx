import { useState } from "react";
import { Check, Download, LoaderCircle } from "lucide-react";
import { usePwaInstall } from "../../../hooks/usePwaInstall";
import {
    getInstallPlatform,
    promptPwaInstall,
} from "../../../lib/pwaInstall";

const platformInstructions = (): string => {
    switch (getInstallPlatform()) {
        case "ios":
            return "Di Safari, ketuk tombol Share, lalu pilih Add to Home Screen.";
        case "android":
            return "Di Chrome, ketuk menu titik tiga, lalu pilih Install app atau Tambahkan ke layar utama.";
        default:
            return "Buka menu browser, lalu pilih Install app atau Tambahkan ke layar utama bila tersedia.";
    }
};

/**
 * Tombol pemasangan PWA berupa ikon saja sesuai permintaan user.
 * Nama aksesibelnya tetap jelas untuk screen reader dan tooltip,
 * sedangkan teks di sekitar tombol menjelaskan fungsinya.
 */
const InstallAppControl = () => {
    const { canPrompt, isInstalled } = usePwaInstall();
    const [isPrompting, setIsPrompting] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const handleInstall = async () => {
        if (isInstalled || isPrompting) return;

        if (!canPrompt) {
            setMessage(platformInstructions());
            return;
        }

        setIsPrompting(true);
        setMessage(null);

        try {
            const result = await promptPwaInstall();
            if (result === "dismissed") {
                setMessage(
                    "Pemasangan dibatalkan. Kamu bisa mencobanya lagi lewat menu browser.",
                );
            } else if (result === "unavailable") {
                setMessage(platformInstructions());
            }
        } catch {
            setMessage(platformInstructions());
        } finally {
            setIsPrompting(false);
        }
    };

    return (
        <div className="min-w-0">
            <div className="flex min-h-11 items-center justify-between gap-4">
                <p
                    role="status"
                    className="min-w-0 text-sm leading-relaxed text-slate-600"
                >
                    {isInstalled
                        ? "Aplikasi sudah terpasang di perangkat ini."
                        : "Pasang MoneyTracker ke layar utama tanpa Play Store. Ini aplikasi web (PWA), jadi selalu mengikuti versi website terbaru."}
                </p>
                <button
                    type="button"
                    onClick={handleInstall}
                    disabled={isInstalled || isPrompting}
                    aria-label={
                        isInstalled
                            ? "Aplikasi sudah terpasang"
                            : "Unduh Aplikasi"
                    }
                    title={
                        isInstalled
                            ? "Aplikasi sudah terpasang"
                            : "Unduh Aplikasi"
                    }
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        isInstalled
                            ? "cursor-not-allowed bg-secondary/15 text-secondary"
                            : "cursor-pointer bg-primary text-white hover:bg-primary/90 active:bg-primary/80 disabled:cursor-wait disabled:opacity-70"
                    }`}
                >
                    {isInstalled ? (
                        <Check className="h-5 w-5" aria-hidden="true" />
                    ) : isPrompting ? (
                        <LoaderCircle
                            className="h-5 w-5 motion-safe:animate-spin"
                            aria-hidden="true"
                        />
                    ) : (
                        <Download className="h-5 w-5" aria-hidden="true" />
                    )}
                </button>
            </div>
            {message && !isInstalled && (
                <p
                    role="status"
                    aria-live="polite"
                    className="mt-3 rounded-xl bg-primary/5 px-3.5 py-3 text-sm leading-relaxed text-slate-700"
                >
                    {message}
                </p>
            )}
        </div>
    );
};

export default InstallAppControl;
