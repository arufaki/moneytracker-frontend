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
        content: "Transaksi berhasil ditambahkan!\n\nMie ayam: Rp 15.000\nKategori: Makanan\nWallet: GoPay\nTanggal: 1 Okt 2026, 10:24\nSaldo GoPay: Rp 835.000",
        timestamp: "10:24",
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
        content: "Saldo GoPay kamu saat ini:\nRp 835.000",
        timestamp: "10:25",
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
        content: "Total pengeluaran kategori Makanan bulan ini:\nRp 800.000 (+12% dari bulan lalu)",
        timestamp: "10:25",
    },
];
