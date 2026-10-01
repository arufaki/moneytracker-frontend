import React from "react";
import { Sparkles } from "lucide-react";

interface ChatBubbleButtonProps {
    onClick: () => void;
}

const ChatBubbleButton: React.FC<ChatBubbleButtonProps> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            title="Buka Chat AI"
            aria-label="Buka Chat AI"
            className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-xl shadow-primary/40 transition-all duration-300 hover:scale-105 hover:bg-primary/90 active:scale-95 cursor-pointer"
        >
            <Sparkles size={24} className="transition-transform duration-300 hover:scale-110" />
        </button>
    );
};

export default ChatBubbleButton;
