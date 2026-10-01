import React from "react";
import { Sparkles, Utensils, Wallet, CheckCheck, TrendingUp, CreditCard } from "lucide-react";
import type { ChatMessageItem, ChatCardData } from "../../../types/chat";

interface ChatMessageProps {
    message: ChatMessageItem;
}

const RenderCard: React.FC<{ card: ChatCardData }> = ({ card }) => {
    switch (card.type) {
        case "transaction":
            return (
                <div className="mt-2.5 w-full rounded-2xl bg-white p-3.5 shadow-sm border border-slate-100/80 text-xs">
                    {/* Card Header */}
                    <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-500 shrink-0">
                                <Utensils size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm leading-tight">{card.title}</h4>
                                <p className="font-extrabold text-slate-900 text-base leading-tight">{card.amount}</p>
                            </div>
                        </div>
                        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-500 border border-rose-100">
                            {card.badgeText || "Pengeluaran"}
                        </span>
                    </div>

                    {/* Card Details */}
                    <div className="space-y-1.5 text-slate-600">
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Kategori</span>
                            <span className="font-medium text-slate-700">{card.category}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Wallet</span>
                            <span className="font-medium text-slate-700">{card.wallet}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Tanggal</span>
                            <span className="font-medium text-slate-700">{card.date}</span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-slate-50">
                            <span className="text-slate-400">Saldo {card.wallet}</span>
                            <span className="font-semibold text-slate-800">{card.balanceAfter}</span>
                        </div>
                    </div>
                </div>
            );

        case "balance":
            return (
                <div className="mt-2.5 w-full rounded-2xl bg-white p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500 text-white shadow-md shadow-sky-500/20 shrink-0">
                            <Wallet size={22} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-400 leading-none">{card.title}</p>
                            <p className="text-xl font-bold text-slate-900 leading-tight mt-1">{card.amount}</p>
                        </div>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
                        <CreditCard size={18} />
                    </div>
                </div>
            );

        case "summary":
            return (
                <div className="mt-2.5 w-full rounded-2xl bg-rose-50/70 p-3.5 border border-rose-100/80 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-500 shrink-0">
                            <Utensils size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-500">{card.title}</p>
                            <p className="text-base font-extrabold text-slate-900">{card.amount}</p>
                        </div>
                    </div>
                    {card.percentage && (
                        <div className="flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-rose-500 border border-rose-200/50 shadow-xs">
                            <TrendingUp size={14} />
                            <span>{card.percentage}</span>
                        </div>
                    )}
                </div>
            );

        default:
            return null;
    }
};

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
    const isUser = message.role === "user";

    if (isUser) {
        return (
            <div className="flex justify-end mb-3">
                <div className="max-w-[85%] rounded-2xl rounded-tr-xs bg-primary px-4 py-2.5 text-white shadow-sm shadow-primary/20">
                    <p className="text-xs sm:text-sm font-medium leading-relaxed">{message.content}</p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/75">
                        <span>{message.timestamp}</span>
                        <CheckCheck size={13} className="text-white/90" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-start gap-2.5 mb-4">
            <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <Sparkles size={16} />
            </div>

            <div className="flex-1 max-w-[88%]">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700 leading-snug">{message.content}</p>
                    <span className="text-[10px] text-slate-400 shrink-0">{message.timestamp}</span>
                </div>

                {message.card && <RenderCard card={message.card} />}
            </div>
        </div>
    );
};

export default ChatMessage;
