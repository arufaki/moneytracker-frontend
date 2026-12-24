import { useSyncExternalStore } from "react";
import {
    getPwaInstallSnapshot,
    subscribeToPwaInstall,
} from "../lib/pwaInstall";

export const usePwaInstall = () =>
    useSyncExternalStore(
        subscribeToPwaInstall,
        getPwaInstallSnapshot,
        getPwaInstallSnapshot,
    );
