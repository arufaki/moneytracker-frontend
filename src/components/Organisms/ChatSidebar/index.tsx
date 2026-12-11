import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, TriangleAlert, X } from "lucide-react";
import ChatMessage from "../../Molecules/ChatMessage";
import { useChat } from "../../../hooks/useChat";
import { useEscapeKey } from "../../../hooks/useEscapeKey";
import type { ChatMessageItem } from "../../../types/chat";

interface ChatSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

/** Contoh perintah yang benar-benar dipahami backend, untuk state kosong. */
const EXAMPLE_PROMPTS = [
    "Beli mie ayam 15rb dari GoPay",
    "Saldo GoPay berapa?",
    "Pengeluaran makan bulan ini berapa?",
];

/** Sapaan pembuka AI saat chat pertama kali dibuka, hanya tampilan state kosong, bukan pesan sungguhan. */
const GREETING_TEXT =
    "Halo, saya Money Tracker AI, asisten pencatat keuanganmu. Ceritakan transaksimu dengan bahasa sehari-hari, atau kirim /help untuk melihat panduan lengkapnya.";

const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, onClose }) => {
    const { messages, isTyping, sendMessage, error, rateLimitCountdown, retryLastMessage, clearError } = useChat();
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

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
            className={`fixed inset-x-3 top-3 bottom-3 z-40 flex flex-col rounded-xl bg-white shadow-2xl border border-slate-100 transition-all duration-300 ease-in-out lg:inset-x-auto lg:right-4 lg:top-4 lg:bottom-4 lg:w-120 ${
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

                    <div className="flex items-center gap-2">
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            title="Tutup Chat"
                            aria-label="Tutup Chat"
                            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                        >
                            <X size={18} aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* Subtitles */}
                <p className="text-xs text-slate-400 leading-tight">Tulis transaksi, tanya saldo, atau minta ringkasan.</p>
            </div>

            {/* Chat Body (Messages List) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin [scrollbar-color:var(--color-slate-300)_transparent]">
                {messages.length === 0 && !isTyping ? (
                    <div className="space-y-3">
                        <ChatMessage message={greetingMessage} />
                        <div className="flex flex-col items-center gap-3 px-2 pt-1 text-center">
                            <p className="text-xs leading-relaxed text-slate-400">
                                Atau coba salah satu contoh di bawah ini.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                {EXAMPLE_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        onClick={() => setInputValue(prompt)}
                                        className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 transition-colors hover:border-primary/40 hover:text-primary"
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
                        className="shrink-0 cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Coba lagi
                    </button>
                    <button
                        type="button"
                        onClick={clearError}
                        aria-label="Tutup pesan"
                        className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-500 hover:bg-rose-100"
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
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Tulis pesan atau transaksi..."
                        aria-label="Tulis pesan atau transaksi"
                        maxLength={500}
                        disabled={rateLimitCountdown > 0}
                        className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isTyping || rateLimitCountdown > 0}
                        aria-label="Kirim pesan"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary cursor-pointer shrink-0"
                    >
                        <Send size={16} aria-hidden="true" />
                    </button>
                </form>
            </div>
        </aside>
    );
};

export default ChatSidebar;
