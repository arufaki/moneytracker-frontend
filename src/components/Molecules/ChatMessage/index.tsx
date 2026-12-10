import React from "react";
import { Sparkles, CheckCheck } from "lucide-react";
import type { ChatMessageItem } from "../../../types/chat";

interface ChatMessageProps {
    message: ChatMessageItem;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
    const isUser = message.role === "user";

    if (isUser) {
        return (
            <div className="flex justify-end mb-3">
                <div className="max-w-[85%] rounded-2xl rounded-tr-xs bg-primary px-4 py-2.5 text-white shadow-sm shadow-primary/20">
                    <p className="text-xs sm:text-sm font-medium leading-relaxed whitespace-pre-line">{message.content}</p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/75">
                        <span>{message.timestamp}</span>
                        <CheckCheck size={13} className="text-white/90" aria-hidden="true" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-start gap-2.5 mb-4">
            <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <Sparkles size={16} aria-hidden="true" />
            </div>

            <div className="flex-1 max-w-[88%]">
                <div className="rounded-2xl rounded-tl-xs bg-white p-3.5 shadow-xs border border-slate-100/80">
                    <div className="flex items-center justify-between gap-2 mb-1.5 border-b border-slate-100/60 pb-1.5">
                        <span className="text-[11px] font-heading font-bold text-slate-800">Money Tracker AI</span>
                        <span className="text-[10px] text-slate-400 shrink-0">{message.timestamp}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-normal">{message.content}</p>
                </div>
            </div>
        </div>
    );
};

export default ChatMessage;
