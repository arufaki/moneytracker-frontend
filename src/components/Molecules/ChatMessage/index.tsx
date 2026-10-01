import React from "react";
import { Sparkles, CheckCheck } from "lucide-react";
import type { ChatMessageItem } from "../../../types/chat";
import ChatCard from "../ChatCard";

interface ChatMessageProps {
    message: ChatMessageItem;
}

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

                {message.card && <ChatCard card={message.card} />}
            </div>
        </div>
    );
};

export default ChatMessage;
