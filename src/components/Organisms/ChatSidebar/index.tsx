import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X } from "lucide-react";
import ChatMessage from "../../Molecules/ChatMessage";
import { useChat } from "../../../hooks/useChat";

interface ChatSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, onClose }) => {
    const { messages, isTyping, sendMessage } = useChat();
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isTyping, isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose]);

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
            <div className="flex-1 overflow-y-auto p-4 space-y-2 [scrollbar-width:thin] [scrollbar-color:var(--color-slate-300)_transparent]">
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
                                <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]" />
                                <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]" />
                                <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]" />
                            </span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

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
                        className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim()}
                        aria-label="Kirim pesan"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white transition-all hover:bg-primary/90 disabled:opacity-40 disabled:hover:bg-primary cursor-pointer shrink-0"
                    >
                        <Send size={16} aria-hidden="true" />
                    </button>
                </form>
            </div>
        </aside>
    );
};

export default ChatSidebar;
