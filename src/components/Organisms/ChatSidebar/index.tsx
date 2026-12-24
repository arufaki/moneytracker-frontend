import React, { useState, useRef, useEffect } from "react";
import { CircleHelp, Sparkles, Send, TriangleAlert, X } from "lucide-react";
import ChatMessage from "../../Molecules/ChatMessage";
import { useChat } from "../../../hooks/useChat";
import { useEscapeKey } from "../../../hooks/useEscapeKey";
import type { ChatMessageItem } from "../../../types/chat";

interface ChatSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenHelp: () => void;
    /** Contoh dari dialog bantuan yang mengisi input, tanpa mengirim. */
    prefill: { text: string; nonce: number };
}

/** Contoh perintah yang benar-benar dipahami backend, untuk state kosong. */
const EXAMPLE_PROMPTS = [
    "Beli mie ayam 15rb dari GoPay",
    "Saldo GoPay berapa?",
    "Pengeluaran bulan ini berapa?",
    "Transaksi terakhirku apa aja?",
];

/** Sapaan pembuka AI saat chat pertama kali dibuka, hanya tampilan state kosong, bukan pesan sungguhan. */
const GREETING_TEXT =
    "Halo, saya Money Tracker AI, asisten pencatat keuanganmu. Ceritakan transaksimu dengan bahasa sehari-hari, atau kirim /help untuk melihat panduan lengkapnya.";

const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, onClose, onOpenHelp, prefill }) => {
    const { messages, isTyping, sendMessage, error, rateLimitCountdown, retryLastMessage, clearError } = useChat();
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Contoh dari dialog bantuan mengisi input saat nonce berubah.
    // Pola penyesuaian state saat render (rekomendasi React untuk
    // state yang mengikuti prop), bukan setState di effect.
    const [appliedPrefillNonce, setAppliedPrefillNonce] = useState(0);
    if (prefill.nonce !== appliedPrefillNonce) {
        setAppliedPrefillNonce(prefill.nonce);
        if (prefill.nonce > 0) setInputValue(prefill.text);
    }

    const focusedPrefillNonceRef = useRef(0);
    useEffect(() => {
        if (
            prefill.nonce > 0 &&
            isOpen &&
            focusedPrefillNonceRef.current !== prefill.nonce
        ) {
            focusedPrefillNonceRef.current = prefill.nonce;
            inputRef.current?.focus();
        }
    }, [prefill.nonce, isOpen]);

    const [greetingTimestamp] = useState(() => {
        const now = new Date();
        return `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    });
    const greetingMessage: ChatMessageItem = {
        id: "greeting",
        role: "ai",
        content: GREETING_TEXT,
        timestamp: greetingTimestamp,
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isTyping, isOpen]);

    useEscapeKey(onClose, isOpen);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        sendMessage(inputValue);
        setInputValue("");
    };

    return (
        <aside
            role="complementary"
            aria-label="Chat AI"
            aria-hidden={!isOpen}
            inert={!isOpen}
            className={`fixed inset-x-3 top-3 bottom-3 z-40 flex flex-col rounded-xl bg-white shadow-2xl border border-slate-100 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:inset-x-auto lg:right-4 lg:top-4 lg:bottom-4 lg:w-120 ${
                isOpen ? "translate-x-0 opacity-100" : "translate-x-[110%] opacity-0 pointer-events-none"
            }`}
        >
            {/* Header */}
            <div className="flex flex-col border-b border-slate-100 p-4 pb-3 bg-white/80 backdrop-blur-md rounded-t-xl">
                <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-600 border border-emerald-100 shrink-0">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                            Online
                        </span>
                        <h3 className="font-heading font-bold text-slate-800 text-sm leading-none truncate">Money Tracker AI</h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={onOpenHelp}
                            title="Bantuan"
                            aria-label="Buka bantuan"
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            <CircleHelp size={20} aria-hidden="true" />
                        </button>
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={onClose}
                            title="Tutup Chat"
                            aria-label="Tutup Chat"
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            <X size={18} aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* Subtitles */}
                <p className="text-xs leading-relaxed text-slate-500">Catat transaksi, tanya data keuangan, cek history, atau batalkan transaksi.</p>
            </div>

            {/* Chat Body (Messages List) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin [scrollbar-color:var(--color-slate-300)_transparent]">
                {messages.length === 0 && !isTyping ? (
                    <div className="space-y-3">
                        <ChatMessage message={greetingMessage} />
                        <div className="flex flex-col items-center gap-3 px-2 pt-1 text-center">
                            <p className="text-xs leading-relaxed text-slate-500">
                                Atau coba salah satu contoh di bawah ini.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                {EXAMPLE_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        onClick={() => setInputValue(prompt)}
                                        className="inline-flex min-h-11 max-w-full cursor-pointer items-center rounded-full border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-slate-700 transition-colors [overflow-wrap:anywhere] hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/5"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg) => (
                            <ChatMessage key={msg.id} message={msg} />
                        ))}
                        {isTyping && (
                            <div className="flex items-start gap-2.5 mb-4" aria-live="polite">
                                <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                                    <Sparkles size={16} aria-hidden="true" />
                                </div>
                                <div className="rounded-2xl rounded-tl-xs bg-white px-4 py-3.5 shadow-xs border border-slate-100/80">
                                    <span className="flex items-center gap-1" aria-label="AI sedang mengetik">
                                        <span className="h-2 w-2 rounded-full bg-slate-400 motion-safe:animate-bounce [animation-delay:0ms]" />
                                        <span className="h-2 w-2 rounded-full bg-slate-400 motion-safe:animate-bounce [animation-delay:150ms]" />
                                        <span className="h-2 w-2 rounded-full bg-slate-400 motion-safe:animate-bounce [animation-delay:300ms]" />
                                    </span>
                                </div>
                            </div>
                        )}
                    </>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Error banner: pesan ramah + hitung mundur rate limit + coba lagi */}
            {error !== null && (
                <div
                    role="alert"
                    className="mx-4 mb-2 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
                >
                    <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p className="flex-1 leading-relaxed">
                        {rateLimitCountdown > 0
                            ? `Terlalu banyak pesan. Coba lagi dalam ${rateLimitCountdown} detik.`
                            : error}
                    </p>
                    <button
                        type="button"
                        onClick={retryLastMessage}
                        disabled={rateLimitCountdown > 0 || isTyping}
                        className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg bg-rose-600 px-3 py-2 font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Coba lagi
                    </button>
                    <button
                        type="button"
                        onClick={clearError}
                        aria-label="Tutup pesan"
                        className="-my-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-600 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Footer Input */}
            <div className="p-3 border-t border-slate-100 bg-white rounded-b-xl">
                <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 rounded-2xl bg-slate-100/70 p-1.5 pl-3 border border-slate-200/50 focus-within:border-primary/50 focus-within:bg-white focus-within:shadow-xs transition-all"
                >
                    <Sparkles size={18} className="text-primary/70 shrink-0" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Tulis pesan atau transaksi..."
                        aria-label="Tulis pesan atau transaksi"
                        maxLength={500}
                        disabled={rateLimitCountdown > 0}
                        className="min-w-0 flex-1 bg-transparent text-base text-slate-800 placeholder-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isTyping || rateLimitCountdown > 0}
                        aria-label="Kirim pesan"
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary"
                    >
                        <Send size={16} aria-hidden="true" />
                    </button>
                </form>
            </div>
        </aside>
    );
};

export default ChatSidebar;
