import { useRef } from "react";
import type { LucideIcon } from "lucide-react";
import {
    History,
    MessageCircleQuestion,
    ReceiptText,
    Smartphone,
    Undo2,
    Wallet,
    X,
} from "lucide-react";
import { useDialog } from "../../../hooks/useDialog";
import { usePresence } from "../../../hooks/usePresence";
import { dialogOverlayClass, dialogPanelClass } from "../../../lib/dialogMotion";
import InstallAppControl from "../../Molecules/InstallAppControl";

interface HelpDialogProps {
    open: boolean;
    onClose: () => void;
    /** Klik contoh: isi input chat dengan teks ini, tanpa mengirim. */
    onSelectExample: (text: string) => void;
}

interface HelpSection {
    title: string;
    icon: LucideIcon;
    description: string;
    examples: string[];
}

/**
 * Contoh hanya yang benar-benar didukung backend: catat transaksi,
 * tanya keuangan, atur wallet, transaksi terakhir, dan batalkan
 * transaksi terakhir. Bagian History mengarahkan ke halaman History
 * dan contoh chat-nya menanyakan transaksi terakhir.
 */
const HELP_SECTIONS: HelpSection[] = [
    {
        title: "Catat transaksi",
        icon: ReceiptText,
        description:
            "Ceritakan pemasukan atau pengeluaranmu, AI mencatatnya ke wallet yang kamu sebut.",
        examples: ["Beli mie ayam 15rb dari GoPay", "Gaji masuk 5jt ke BCA"],
    },
    {
        title: "Tanya keuangan",
        icon: MessageCircleQuestion,
        description:
            "Tanya saldo atau pengeluaranmu, AI menjawab dari data yang sudah tercatat.",
        examples: [
            "Saldo GoPay berapa?",
            "Pengeluaran bulan ini berapa?",
            "Pengeluaran hari ini buat apa aja? Tidak termasuk transfer",
            "Pengeluaran terbesar dan terkecil bulan ini buat apa?",
            "Total saldo GoPay dan DANA berapa?",
        ],
    },
    {
        title: "Atur wallet",
        icon: Wallet,
        description: "Buat wallet baru atau ubah saldo wallet lewat chat.",
        examples: [
            "Buat wallet Dana saldo 100rb",
            "Update saldo GoPay jadi 500rb",
        ],
    },
    {
        title: "History",
        icon: History,
        description:
            "Lihat semua transaksi di halaman History, atau tanya transaksi terakhirmu lewat chat.",
        examples: ["Transaksi terakhirku apa aja?"],
    },
    {
        title: "Batalkan transaksi",
        icon: Undo2,
        description:
            "Salah catat? Minta AI membatalkan transaksi terakhir, saldo wallet kembali seperti sebelumnya.",
        examples: ["Batalkan transaksi terakhir"],
    },
];

/**
 * Dialog bantuan berisi contoh perintah Chat AI. Kerangka mengikuti
 * pola FormDialog (overlay, panel bottom-sheet di mobile, Escape,
 * aria-modal), dengan fokus awal ke tombol tutup dan isi yang bisa
 * di-scroll di layar sempit. Klik contoh hanya mengisi input chat,
 * tidak pernah mengirim otomatis.
 */
const HelpDialog = ({ open, onClose, onSelectExample }: HelpDialogProps) => {
    const panelRef = useRef<HTMLDivElement>(null);
    useDialog({ open, onClose, containerRef: panelRef });
    const { rendered, isClosing } = usePresence(open);

    if (!rendered) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <button
                type="button"
                tabIndex={-1}
                data-press="none"
                aria-label="Tutup dialog bantuan"
                onClick={onClose}
                className={dialogOverlayClass(isClosing)}
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="help-dialog-title"
                className={`relative flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl ${dialogPanelClass(isClosing)}`}
            >
                <div className="flex items-start justify-between gap-4 p-5 pb-3 sm:p-6 sm:pb-4">
                    <div className="min-w-0">
                        <h2
                            id="help-dialog-title"
                            className="font-heading text-lg font-bold text-gray-900"
                        >
                            Bantuan
                        </h2>
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
                            Contoh perintah yang bisa kamu pakai di Chat AI.
                            Klik contoh untuk mengisi chat, lalu periksa dulu
                            sebelum mengirim.
                        </p>
                    </div>
                    <button
                        type="button"
                        data-dialog-initial-focus
                        onClick={onClose}
                        aria-label="Tutup dialog bantuan"
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="space-y-5 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
                    {HELP_SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <section key={section.title}>
                                <h3 className="flex items-center gap-2.5 font-heading text-sm font-bold text-gray-900">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Icon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    {section.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                    {section.description}
                                </p>
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                    {section.examples.map((example) => (
                                        <button
                                            key={example}
                                            type="button"
                                            onClick={() =>
                                                onSelectExample(example)
                                            }
                                            className="inline-flex min-h-11 max-w-full cursor-pointer items-center rounded-full border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-slate-700 transition-colors [overflow-wrap:anywhere] hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/5"
                                        >
                                            {example}
                                        </button>
                                    ))}
                                </div>
                            </section>
                        );
                    })}

                    <section className="border-t border-slate-100 pt-5">
                        <h3 className="flex items-center gap-2.5 font-heading text-sm font-bold text-gray-900">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Smartphone
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            Aplikasi di layar utama
                        </h3>
                        <div className="mt-2.5">
                            <InstallAppControl />
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default HelpDialog;
