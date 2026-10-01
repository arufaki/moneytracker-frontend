import React from "react";
import type { ChatCardData } from "../../../types/chat";

interface ChatCardProps {
    card: ChatCardData;
}

const ChatCard: React.FC<ChatCardProps> = ({ card }) => {
    switch (card.type) {
        case "transaction":
            return (
                <div className="mt-2.5 w-full rounded-2xl bg-white p-4 shadow-xs border border-slate-100 text-xs">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3 pb-2.5 border-b border-slate-100">
                        <div>
                            <h4 className="font-heading font-bold text-slate-800 text-sm leading-tight">{card.title}</h4>
                            <p className="font-heading font-extrabold text-slate-900 text-base leading-tight mt-1">{card.amount}</p>
                        </div>
                        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-500 border border-rose-100">
                            {card.badgeText || "Pengeluaran"}
                        </span>
                    </div>

                    {/* Details list */}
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
                        <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                            <span className="text-slate-400">Saldo {card.wallet}</span>
                            <span className="font-heading font-semibold text-slate-800">{card.balanceAfter}</span>
                        </div>
                    </div>
                </div>
            );

        case "balance":
            return (
                <div className="mt-2.5 w-full rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
                    <p className="text-xs font-medium text-slate-400">{card.title}</p>
                    <p className="font-heading text-xl font-extrabold text-slate-900 mt-1">{card.amount}</p>
                </div>
            );

        case "summary":
            return (
                <div className="mt-2.5 w-full rounded-2xl bg-white p-3.5 shadow-xs border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-slate-400">{card.title}</p>
                        <p className="font-heading text-base font-extrabold text-slate-900 mt-0.5">{card.amount}</p>
                    </div>
                    {card.percentage && (
                        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-heading font-bold text-rose-500 border border-rose-100">
                            {card.percentage}
                        </span>
                    )}
                </div>
            );

        default:
            return null;
    }
};

export default ChatCard;
