import React from "react";
import { Sparkles, X } from "lucide-react";

interface ChatBubbleButtonProps {
    isOpen: boolean;
    onClick: () => void;
}

const ChatBubbleButton: React.FC<ChatBubbleButtonProps> = ({ isOpen, onClick }) => {
    return (
        <button
            onClick={onClick}
            title={isOpen ? "Tutup Chat AI" : "Buka Chat AI"}
            aria-label={isOpen ? "Tutup Chat AI" : "Buka Chat AI"}
            className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-xl shadow-primary/40 transition-all duration-300 hover:scale-105 hover:bg-primary/90 active:scale-95 cursor-pointer"
        >
            <div className="relative flex items-center justify-center">
                {isOpen ? (
                    <X size={24} className="transition-transform duration-300 rotate-0 hover:rotate-90" />
                ) : (
                    <Sparkles size={24} className="transition-transform duration-300 hover:scale-110" />
                )}
            </div>
        </button>
    );
};

export default ChatBubbleButton;
