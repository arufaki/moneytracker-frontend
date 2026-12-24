export interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    prompt: () => Promise<void>;
    readonly userChoice: Promise<{
        outcome: "accepted" | "dismissed";
        platform: string;
    }>;
}

export interface PwaInstallSnapshot {
    canPrompt: boolean;
    isInstalled: boolean;
}

type Listener = () => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedByEvent = false;
let initialized = false;
const listeners = new Set<Listener>();

const isStandaloneDisplay = (): boolean => {
    if (typeof window === "undefined") return false;

    const navigatorWithStandalone = window.navigator as Navigator & {
        standalone?: boolean;
    };

    return (
        window.matchMedia("(display-mode: standalone)").matches ||
        navigatorWithStandalone.standalone === true
    );
};

let snapshot: PwaInstallSnapshot = {
    canPrompt: false,
    isInstalled: isStandaloneDisplay(),
};

const emitChange = () => {
    snapshot = {
        canPrompt: deferredPrompt !== null,
        isInstalled: installedByEvent || isStandaloneDisplay(),
    };
    listeners.forEach((listener) => listener());
};

const handleBeforeInstallPrompt = (event: Event) => {
    // Simpan prompt browser agar hanya muncul saat user menekan ikon.
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    emitChange();
};

const handleAppInstalled = () => {
    installedByEvent = true;
    deferredPrompt = null;
    emitChange();
};

/**
 * Daftarkan listener sedini mungkin. Chrome dapat mengirim
 * beforeinstallprompt sebelum user membuka Settings atau Bantuan,
 * jadi event ini tidak boleh baru ditangkap oleh komponen tombol.
 */
export const initializePwaInstallCapture = (): void => {
    if (initialized || typeof window === "undefined") return;
    initialized = true;

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    emitChange();
};

export const subscribeToPwaInstall = (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

export const getPwaInstallSnapshot = (): PwaInstallSnapshot => snapshot;

export type PwaInstallResult = "accepted" | "dismissed" | "unavailable";

export const promptPwaInstall = async (): Promise<PwaInstallResult> => {
    const promptEvent = deferredPrompt;
    if (!promptEvent) return "unavailable";

    // Satu deferred prompt hanya dapat dipakai sekali.
    deferredPrompt = null;
    emitChange();

    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;

    if (choice.outcome === "accepted") {
        installedByEvent = true;
        emitChange();
    }

    return choice.outcome;
};

export type InstallPlatform = "ios" | "android" | "other";

export const getInstallPlatform = (): InstallPlatform => {
    if (typeof window === "undefined") return "other";

    const userAgent = window.navigator.userAgent;
    const isIosDevice =
        /iPhone|iPad|iPod/i.test(userAgent) ||
        (window.navigator.platform === "MacIntel" &&
            window.navigator.maxTouchPoints > 1);

    if (isIosDevice) return "ios";
    if (/Android/i.test(userAgent)) return "android";
    return "other";
};
