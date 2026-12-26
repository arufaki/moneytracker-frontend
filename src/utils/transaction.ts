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
