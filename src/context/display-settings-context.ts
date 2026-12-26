/**
 * Objek context + tipe pengaturan tampilan (mata uang + bahasa).
 * Dipisah dari provider supaya file provider hanya mengekspor
 * komponen (aturan `react-refresh`), pola yang sama dengan auth.
 */
import { createContext } from "react";
import type { Language, TranslationKey } from "../i18n/dictionary";
import type { CurrencyCode } from "../utils/format";

export interface RateInfo {
    rate: number;
    /** Tanggal kurs "YYYY-MM-DD". */
    date: string;
    source: string;
}

export interface DisplaySettingsValue {
    /** Mata uang tampilan terpilih (dari profil/cache). */
    currency: CurrencyCode;
    /** Kurs IDR -> currency; null berarti nominal tampil Rupiah. */
    rateInfo: RateInfo | null;
    language: Language;
    /** Locale format angka/tanggal mengikuti bahasa. */
    locale: string;
    isLoading: boolean;
    isSavingCurrency: boolean;
    isSavingLanguage: boolean;
    /** Pesan error mata uang/kurs untuk ditampilkan di Settings. */
    currencyError: string | null;
    languageError: string | null;
    /** Format nominal Rupiah (tersimpan) ke mata uang tampilan. */
    formatMoney: (amountIdr: number) => string;
    t: (key: TranslationKey, vars?: Record<string, string>) => string;
    setCurrency: (currency: CurrencyCode) => Promise<boolean>;
    setLanguage: (language: Language) => Promise<boolean>;
    reload: () => void;
}

export const DisplaySettingsContext =
    createContext<DisplaySettingsValue | null>(null);
