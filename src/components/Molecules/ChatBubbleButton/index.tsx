import React from "react";
import { Sparkles } from "lucide-react";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface ChatBubbleButtonProps {
    onClick: () => void;
}

const ChatBubbleButton: React.FC<ChatBubbleButtonProps> = ({ onClick }) => {
    const { t } = useDisplaySettings();
    return (
        <button
            onClick={onClick}
            title={t("common.openChat")}
            aria-label={t("common.openChat")}
            className="fixed right-4 bottom-24 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-xl shadow-primary/40 transition-colors duration-300 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/80 motion-safe:animate-dialog-pop-in motion-safe:hover:scale-105 sm:right-6 min-[721px]:bottom-6"
        >
            <Sparkles size={24} aria-hidden="true" />
        </button>
    );
};

export default ChatBubbleButton;
