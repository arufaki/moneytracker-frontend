import type { ChatMessageItem } from "../types/chat";

export const chatDummyData: ChatMessageItem[] = [
    {
        id: "1",
        role: "user",
        content: "tadi beli mie ayam 15rb dari gopay",
        timestamp: "10:24",
    },
    {
        id: "2",
        role: "ai",
        content: "Transaksi berhasil ditambahkan",
        timestamp: "10:24",
        card: {
            type: "transaction",
            title: "Mie ayam",
            amount: "Rp 15.000",
            category: "Makanan",
            wallet: "GoPay",
            date: "1 Okt 2026, 10:24",
            balanceAfter: "Rp 835.000",
            badgeText: "Pengeluaran",
        },
    },
    {
        id: "3",
        role: "user",
        content: "saldo gopay berapa?",
        timestamp: "10:25",
    },
    {
        id: "4",
        role: "ai",
        content: "Saldo GoPay kamu saat ini:",
        timestamp: "10:25",
        card: {
            type: "balance",
            title: "GoPay",
            amount: "Rp 835.000",
            wallet: "GoPay",
        },
    },
    {
        id: "5",
        role: "user",
        content: "pengeluaran makan bulan ini berapa?",
        timestamp: "10:25",
    },
    {
        id: "6",
        role: "ai",
        content: "Total pengeluaran kategori Makanan bulan ini:",
        timestamp: "10:25",
        card: {
            type: "summary",
            title: "Makanan",
            category: "Makanan",
            amount: "Rp 800.000",
            percentage: "+12%",
        },
    },
];
