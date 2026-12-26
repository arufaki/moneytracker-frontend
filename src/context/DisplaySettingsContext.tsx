/**
 * Provider pengaturan tampilan: mata uang + bahasa UI.
 *
 * Sumber kebenaran profil backend (`GET/PATCH /api/profile` field
 * `currency` + `language`). Cache localStorage (per user) dipakai
 * sebagai nilai awal supaya tampilan tidak berkedip saat reload,
 * lalu disegarkan dari profil + endpoint kurs.
 *
 * Nominal tersimpan selalu Rupiah. `formatMoney` mengonversi hanya
 * bila kurs IDR -> mata uang terpilih berhasil dimuat; kurs gagal
 * atau belum termuat berarti nominal tampil Rupiah apa adanya.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { DisplaySettingsContext } from "./display-settings-context";
import type {
    DisplaySettingsValue,
    RateInfo,
} from "./display-settings-context";
import { useAuth } from "../hooks/useAuth";
import { dictionary, DISPLAY_SETTINGS_CACHE_KEY } from "../i18n/dictionary";
import type { Language, TranslationKey } from "../i18n/dictionary";
import { currencyApi, profileApi } from "../lib/api/services";
import { formatMoney as formatMoneyValue, isCurrencyCode } from "../utils/format";
import type { CurrencyCode } from "../utils/format";

const CACHE_KEY = DISPLAY_SETTINGS_CACHE_KEY;

interface CachedSettings {
    userId: number | null;
    currency: CurrencyCode;
    rate: number | null;
    date: string | null;
    source: string | null;
    language: Language;
}

const DEFAULT_CACHE: CachedSettings = {
    userId: null,
    currency: "IDR",
    rate: null,
    date: null,
    source: null,
    language: "id",
};

function loadCache(): CachedSettings {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return DEFAULT_CACHE;
        const parsed = JSON.parse(raw) as Partial<CachedSettings>;
        return {
            userId: typeof parsed.userId === "number" ? parsed.userId : null,
            currency: isCurrencyCode(parsed.currency) ? parsed.currency : "IDR",
            rate:
                typeof parsed.rate === "number" &&
                Number.isFinite(parsed.rate) &&
                parsed.rate > 0
                    ? parsed.rate
                    : null,
            date: typeof parsed.date === "string" ? parsed.date : null,
            source: typeof parsed.source === "string" ? parsed.source : null,
            language: parsed.language === "en" ? "en" : "id",
        };
    } catch {
        return DEFAULT_CACHE;
    }
}

function saveCache(cache: CachedSettings): void {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch {
        // Penyimpanan lokal tidak tersedia; pengaturan tetap berlaku
        // selama halaman ini dibuka dan tersimpan di profil.
    }
}

export function DisplaySettingsProvider({ children }: { children: ReactNode }) {
    const { isAuthenticated, user } = useAuth();
    const userId = user?.id ?? null;

    const [cache, setCache] = useState<CachedSettings>(loadCache);
    const [isSavingCurrency, setIsSavingCurrency] = useState(false);
    const [isSavingLanguage, setIsSavingLanguage] = useState(false);
    const [currencyError, setCurrencyError] = useState<string | null>(null);
    const [languageError, setLanguageError] = useState<string | null>(null);
    const [reloadCount, setReloadCount] = useState(0);
    // Penanda urutan operasi async: hasil lama tidak boleh menimpa
    // pilihan yang lebih baru.
    const sequenceRef = useRef(0);
    const languageChangedRef = useRef(false);

    // Cache mata uang hanya berlaku untuk user pemiliknya; bahasa
    // boleh langsung dipakai (mis. halaman login) sebelum auth siap.
    const ownsCache = isAuthenticated && userId !== null && cache.userId === userId;
    const currency: CurrencyCode = ownsCache ? cache.currency : "IDR";
    const rateInfo = useMemo<RateInfo | null>(
        () =>
            ownsCache && cache.rate !== null && cache.date !== null
                ? {
                      rate: cache.rate,
                      date: cache.date,
                      source: cache.source ?? "",
                  }
                : null,
        [ownsCache, cache.rate, cache.date, cache.source],
    );
    // Loading diturunkan dari state: belum ada cache milik user ini,
    // atau mata uang non-IDR yang kursnya belum termuat (dan belum
    // gagal). Cache yang cocok langsung tampil tanpa kedip.
    const isLoading =
        isAuthenticated &&
        userId !== null &&
        currencyError === null &&
        (cache.userId !== userId || (currency !== "IDR" && rateInfo === null));
    const language = cache.language;
    const locale = language === "en" ? "en-US" : "id-ID";

    const cacheRef = useRef(cache);
    const applyCache = useCallback((next: CachedSettings) => {
        cacheRef.current = next;
        setCache(next);
        saveCache(next);
    }, []);
    const updateCache = useCallback(
        (patch: Partial<CachedSettings>) => {
            applyCache({ ...cacheRef.current, ...patch });
        },
        [applyCache],
    );

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    useEffect(() => {
        if (!isAuthenticated || userId === null) return;
        const sequence = ++sequenceRef.current;
        const isCurrent = () => sequenceRef.current === sequence;
        (async () => {
            try {
                const profile = await profileApi.get();
                if (!isCurrent()) return;
                const profileCurrency = isCurrencyCode(profile.currency)
                    ? profile.currency
                    : "IDR";
                const profileLanguage: Language =
                    languageChangedRef.current
                        ? cacheRef.current.language
                        : profile.language === "en"
                          ? "en"
                          : "id";
                if (profileCurrency === "IDR") {
                    applyCache({
                        userId,
                        currency: "IDR",
                        rate: null,
                        date: null,
                        source: null,
                        language: profileLanguage,
                    });
                    setCurrencyError(null);
                    return;
                }
                try {
                    const rate = await currencyApi.rate(profileCurrency);
                    if (!isCurrent()) return;
                    applyCache({
                        userId,
                        currency: profileCurrency,
                        rate: rate.rate,
                        date: rate.date,
                        source: rate.source,
                        language: profileLanguage,
                    });
                    setCurrencyError(null);
                } catch {
                    if (!isCurrent()) return;
                    // Kurs gagal: pilihan mata uang tetap dari profil,
                    // tapi nominal tampil Rupiah sampai kurs termuat.
                    applyCache({
                        userId,
                        currency: profileCurrency,
                        rate: null,
                        date: null,
                        source: null,
                        language: profileLanguage,
                    });
                    setCurrencyError("rate");
                }
            } catch {
                if (!isCurrent()) return;
                // Profil gagal dimuat: cache (bila milik user ini)
                // tetap dipakai, error ditampilkan di Settings.
                setCurrencyError("load");
            }
        })();
    }, [isAuthenticated, userId, reloadCount, applyCache]);

    const setCurrency = useCallback(
        async (next: CurrencyCode) => {
            if (userId === null || (next === currency && (next === "IDR" || rateInfo !== null))) return false;
            const sequence = ++sequenceRef.current;
            const isCurrent = () => sequenceRef.current === sequence;
            setIsSavingCurrency(true);
            setCurrencyError(null);
            let phase: "rate" | "save" = next === "IDR" ? "save" : "rate";
            try {
                // Kurs diambil dulu: kalau gagal, profil dan tampilan
                // tidak berubah sama sekali (tetap mata uang lama,
                // IDR bila sebelumnya IDR).
                const rate =
                    next === "IDR" ? null : await currencyApi.rate(next);
                if (!isCurrent()) return false;
                phase = "save";
                await profileApi.updateCurrency(next);
                if (!isCurrent()) return false;
                updateCache({
                    userId,
                    currency: next,
                    rate: rate?.rate ?? null,
                    date: rate?.date ?? null,
                    source: rate?.source ?? null,
                });
                return true;
            } catch {
                if (!isCurrent()) return false;
                setCurrencyError(phase);
                return false;
            } finally {
                if (isCurrent()) setIsSavingCurrency(false);
            }
        },
        [currency, rateInfo, updateCache, userId],
    );

    const setLanguage = useCallback(
        async (next: Language) => {
            if (next === language) return false;
            const previous = language;
            languageChangedRef.current = true;
            // Langsung diterapkan supaya UI berubah tanpa refresh;
            // dikembalikan bila penyimpanan ke profil gagal.
            updateCache({ language: next });
            setLanguageError(null);
            if (userId === null) return true;
            setIsSavingLanguage(true);
            try {
                await profileApi.updateLanguage(next);
                return true;
            } catch {
                updateCache({ language: previous });
                setLanguageError("save");
                return false;
            } finally {
                setIsSavingLanguage(false);
            }
        },
        [language, updateCache, userId],
    );

    const reload = useCallback(() => {
        setCurrencyError(null);
        setReloadCount((count) => count + 1);
    }, []);

    const formatMoney = useCallback(
        (amountIdr: number) =>
            formatMoneyValue(amountIdr, currency, rateInfo?.rate ?? null, locale),
        [currency, rateInfo, locale],
    );

    const t = useCallback(
        (key: TranslationKey, vars?: Record<string, string>) => {
            let text = dictionary[language][key];
            if (vars) {
                for (const [name, value] of Object.entries(vars)) {
                    text = text.replaceAll(`{${name}}`, value);
                }
            }
            return text;
        },
        [language],
    );

    const value = useMemo<DisplaySettingsValue>(
        () => ({
            currency,
            rateInfo,
            language,
            locale,
            isLoading,
            isSavingCurrency,
            isSavingLanguage,
            currencyError,
            languageError,
            formatMoney,
            t,
            setCurrency,
            setLanguage,
            reload,
        }),
        [
            currency,
            rateInfo,
            language,
            locale,
            isLoading,
            isSavingCurrency,
            isSavingLanguage,
            currencyError,
            languageError,
            formatMoney,
            t,
            setCurrency,
            setLanguage,
            reload,
        ],
    );

    return (
        <DisplaySettingsContext value={value}>
            {children}
        </DisplaySettingsContext>
    );
}
