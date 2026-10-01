import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X } from "lucide-react";
import ChatMessage from "../../Molecules/ChatMessage";
import { chatDummyData } from "../../../data/chatDummyData";
import type { ChatMessageItem } from "../../../types/chat";

interface ChatSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState<ChatMessageItem[]>(chatDummyData);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

        const userMsg: ChatMessageItem = {
            id: Date.now().toString(),
            role: "user",
            content: inputValue,
            timestamp: timeStr,
        };

        setMessages((prev) => [...prev, userMsg]);
        const text = inputValue;
        setInputValue("");

        // Simulated AI response for interactivity
        setTimeout(() => {
            const aiMsg: ChatMessageItem = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                content: `Siap! Saya telah mencatat request kamu: "${text}"`,
                timestamp: timeStr,
            };
            setMessages((prev) => [...prev, aiMsg]);
        }, 800);
    };

    return (
        <aside
            className={`fixed top-4 right-4 bottom-4 z-40 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col rounded-3xl bg-white shadow-2xl border border-slate-100 transition-all duration-300 ease-in-out ${
                isOpen ? "translate-x-0 opacity-100" : "translate-x-[420px] opacity-0 pointer-events-none"
            }`}
        >
            {/* Header */}
            <div className="flex flex-col border-b border-slate-100 p-4 pb-3 bg-white/80 backdrop-blur-md rounded-t-3xl">
                <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-sm leading-none">Money Tracker AI</h3>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Status Badge */}
                        <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600 border border-emerald-100">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Online</span>
                        </div>

                        {/* Close button */}
                        <button
                            onClick={onClose}
                            title="Tutup Chat"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Subtitles */}
                <p className="text-[11px] font-medium text-slate-500">Asisten keuangan pribadi kamu</p>
                <p className="text-[11px] text-slate-400 leading-tight">Tulis transaksi, tanya saldo, atau minta ringkasan.</p>
            </div>

            {/* Chat Body (Messages List) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-200">
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} message={msg} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Footer Input */}
            <div className="p-3 border-t border-slate-100 bg-white rounded-b-3xl">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2 rounded-2xl bg-slate-100/70 p-1.5 pl-3 border border-slate-200/50 focus-within:border-primary/50 focus-within:bg-white focus-within:shadow-xs transition-all">
                    <Sparkles size={18} className="text-primary/70 shrink-0" />
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Tulis pesan atau transaksi..."
                        className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim()}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white transition-all hover:bg-primary/90 disabled:opacity-40 disabled:hover:bg-primary cursor-pointer shrink-0"
                    >
                        <Send size={16} />
                    </button>
                </form>
            </div>
        </aside>
    );
};

export default ChatSidebar;
