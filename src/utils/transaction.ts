import type { TransactionHistoryItem } from "../lib/api/types";


/** Judul transaksi: deskripsi, atau nama kategori bila deskripsi kosong. */
export function transactionTitle(item: TransactionHistoryItem): string {
    const description = (item.description ?? "").trim();
    return description.length > 0 ? description : item.category_name;
}

/** Nominal bertanda memakai formatter mata uang tampilan. */
export function signedAmountText(
    item: TransactionHistoryItem,
    formatMoney: (amountIdr: number) => string,
): string {
    const sign = item.type === "income" ? "+" : "-";
    return `${sign}${formatMoney(item.amount)}`;
}

/** Tanggal dan jam transaksi format Indonesia, mis. "24 Des 2026, 08.05". */
export function formatTransactionDate(
    iso: string,
    locale: string,
    unavailableText: string,
): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return unavailableText;
    return date.toLocaleString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

/** Kategori pasangan yang dibatalkan bersama oleh backend. */
export function isTransferPairCategory(categoryName: string): boolean {
    const normalized = categoryName.trim().toLowerCase();
    return (
        normalized === "transfer" ||
        normalized === "top up" ||
        normalized === "topup"
    );
}

/** Kunci hari Asia/Jakarta "YYYY-MM-DD" dari sebuah Date. */
export function jakartaDayKey(date: Date): string {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);
    const get = (type: string) =>
        parts.find((part) => part.type === type)?.value ?? "";
    return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Kunci hari Asia/Jakarta dari timestamp ISO transaksi. */
export function transactionDayKey(iso: string): string {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? "" : jakartaDayKey(date);
}

/** Geser kunci hari "YYYY-MM-DD" sejumlah hari (negatif = mundur). */
export function shiftDayKey(key: string, deltaDays: number): string {
    const date = new Date(`${key}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + deltaDays);
    return date.toISOString().slice(0, 10);
}

/**
 * Label hari dari kunci "YYYY-MM-DD": "Hari ini · 28 Desember 2026",
 * "Kemarin · 27 Desember 2026", atau tanggal penuh saja. Bentuk
 * pendek untuk daftar ringkas: "Sen, 28 Des".
 */
export function formatDayLabel(
    key: string,
    locale: string,
    todayText: string,
    yesterdayText: string,
    short = false,
): string {
    const date = new Date(`${key}T12:00:00Z`);
    if (Number.isNaN(date.getTime())) return key;
    const todayKey = jakartaDayKey(new Date());
    if (short) {
        if (key === todayKey) return todayText;
        if (key === shiftDayKey(todayKey, -1)) return yesterdayText;
        return date.toLocaleDateString(locale, {
            weekday: "short",
            day: "numeric",
            month: "short",
            timeZone: "UTC",
        });
    }
    const full = date.toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });
    if (key === todayKey) return `${todayText} · ${full}`;
    if (key === shiftDayKey(todayKey, -1)) return `${yesterdayText} · ${full}`;
    return full;
}

/** Jam transaksi Asia/Jakarta, mis. "08.05". */
export function formatTransactionTime(iso: string, locale: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
    });
}
