/**
 * Mata uang tampilan yang didukung (whitelist sama dengan backend).
 * Data dan input tetap Rupiah; daftar ini hanya untuk tampilan.
 */
export const CURRENCIES = [
    { code: "IDR", name: "Rupiah Indonesia", nameEn: "Indonesian Rupiah" },
    { code: "USD", name: "Dolar Amerika Serikat", nameEn: "US Dollar" },
    { code: "SGD", name: "Dolar Singapura", nameEn: "Singapore Dollar" },
    { code: "MYR", name: "Ringgit Malaysia", nameEn: "Malaysian Ringgit" },
    { code: "EUR", name: "Euro", nameEn: "Euro" },
    { code: "JPY", name: "Yen Jepang", nameEn: "Japanese Yen" },
    { code: "GBP", name: "Pound Sterling Inggris", nameEn: "British Pound Sterling" },
    { code: "AUD", name: "Dolar Australia", nameEn: "Australian Dollar" },
    { code: "CNY", name: "Yuan Tiongkok", nameEn: "Chinese Yuan" },
    { code: "THB", name: "Baht Thailand", nameEn: "Thai Baht" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export function isCurrencyCode(value: unknown): value is CurrencyCode {
    return CURRENCIES.some((currency) => currency.code === value);
}

/** IDR dan JPY tanpa desimal, mata uang lain dua desimal. */
function fractionDigits(currency: CurrencyCode): number {
    return currency === "IDR" || currency === "JPY" ? 0 : 2;
}

const formatters = new Map<string, Intl.NumberFormat>();

function formatterFor(currency: CurrencyCode, locale: string): Intl.NumberFormat {
    const key = `${locale}:${currency}`;
    let formatter = formatters.get(key);
    if (!formatter) {
        const digits = fractionDigits(currency);
        formatter = new Intl.NumberFormat(locale, {
            style: "currency",
            currency,
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
        });
        formatters.set(key, formatter);
    }
    return formatter;
}

/**
 * Format nominal Rupiah untuk tampilan. Bila `currency` bukan IDR
 * dan `rate` (IDR -> currency) valid, nominal dikonversi dulu.
 * Rate kosong/tidak valid berarti tampil Rupiah apa adanya,
 * tidak pernah angka hasil konversi yang salah.
 */
export function formatMoney(
    amountIdr: number,
    currency: CurrencyCode = "IDR",
    rate: number | null = null,
    locale: string = "id-ID",
): string {
    if (
        currency !== "IDR" &&
        rate !== null &&
        Number.isFinite(rate) &&
        rate > 0
    ) {
        return formatterFor(currency, locale).format(amountIdr * rate);
    }
    return formatterFor("IDR", locale).format(amountIdr);
}

/**
 * Format teks input nominal Rupiah saat mengetik: hanya digit,
 * dikelompokkan ribuan dengan titik (1000000 -> "1.000.000").
 * Paste angka berformat ("Rp 1.500.000") ikut bersih. Kosong tetap
 * kosong supaya placeholder tampil; nol tampil "0".
 */
export function formatThousandsInput(value: string): string {
    const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 15);
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Nilai angka bersih dari teks input terformat ribuan. */
export function parseThousandsInput(value: string): number {
    const digits = value.replace(/\D/g, "");
    return digits === "" ? 0 : Number(digits);
}

/** Nominal Rupiah apa adanya, mis. untuk label kurs acuan. */
export const formatRupiah = (value: number, locale: string = "id-ID"): string =>
    formatMoney(value, "IDR", null, locale);
