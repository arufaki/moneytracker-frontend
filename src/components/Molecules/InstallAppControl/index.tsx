import { useState } from "react";
import { Check, Download, LoaderCircle } from "lucide-react";
import { usePwaInstall } from "../../../hooks/usePwaInstall";
import {
    getInstallPlatform,
    promptPwaInstall,
} from "../../../lib/pwaInstall";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

const platformInstructionKey = (): "install.ios" | "install.android" | "install.other" => {
    switch (getInstallPlatform()) {
        case "ios":
            return "install.ios";
        case "android":
            return "install.android";
        default:
            return "install.other";
    }
};

/**
 * Tombol pemasangan PWA berupa ikon saja sesuai permintaan user.
 * Nama aksesibelnya tetap jelas untuk screen reader dan tooltip,
 * sedangkan teks di sekitar tombol menjelaskan fungsinya.
 */
const InstallAppControl = () => {
    const { t } = useDisplaySettings();
    const { canPrompt, isInstalled } = usePwaInstall();
    const [isPrompting, setIsPrompting] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const handleInstall = async () => {
        if (isInstalled || isPrompting) return;

        if (!canPrompt) {
            setMessage(t(platformInstructionKey()));
            return;
        }

        setIsPrompting(true);
        setMessage(null);

        try {
            const result = await promptPwaInstall();
            if (result === "dismissed") {
setMessage(t("install.dismissed"));
            } else if (result === "unavailable") {
                setMessage(t(platformInstructionKey()));
            }
        } catch {
            setMessage(t(platformInstructionKey()));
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
                        ? t("install.installed")
                        : t("install.prompt")}
                </p>
                <button
                    type="button"
                    onClick={handleInstall}
                    disabled={isInstalled || isPrompting}
                    aria-label={
                        isInstalled
                            ? t("install.installedLabel")
                            : t("install.download")
                    }
                    title={
                        isInstalled
                            ? t("install.installedLabel")
                            : t("install.download")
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
