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
            className="fixed right-4 bottom-24 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-xl shadow-primary/40 transition-colors duration-300 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/80 motion-safe:transition-transform motion-safe:hover:scale-105 motion-safe:active:scale-95 sm:right-6 min-[721px]:bottom-6"
        >
            <Sparkles size={24} aria-hidden="true" />
        </button>
    );
};

export default ChatBubbleButton;
