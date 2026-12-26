/**
 * Hook konsumen DisplaySettingsContext. Melempar kalau dipakai di
 * luar provider supaya kesalahan wiring ketahuan langsung.
 */
import { useContext } from "react";
import { DisplaySettingsContext } from "../context/display-settings-context";
import type { DisplaySettingsValue } from "../context/display-settings-context";

export function useDisplaySettings(): DisplaySettingsValue {
    const value = useContext(DisplaySettingsContext);
    if (!value) {
        throw new Error(
            "useDisplaySettings harus dipakai di dalam <DisplaySettingsProvider>.",
        );
    }
    return value;
}
