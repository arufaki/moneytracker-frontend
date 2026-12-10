import { useEffect, useRef, useState } from "react";
import { chatDummyData } from "../data/chatDummyData";
import type { ChatMessageItem } from "../types/chat";

export function useChat(initialMessages: ChatMessageItem[] = chatDummyData) {
    const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
    const [isTyping, setIsTyping] = useState(false);
    const replyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (replyTimeoutRef.current) {
                clearTimeout(replyTimeoutRef.current);
            }
        };
    }, []);

    const sendMessage = (content: string) => {
        if (!content.trim()) return;

        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

        const userMsg: ChatMessageItem = {
            id: Date.now().toString(),
            role: "user",
            content,
            timestamp: timeStr,
        };

        setMessages((prev) => [...prev, userMsg]);
        setIsTyping(true);

        // Simulated AI response
        replyTimeoutRef.current = setTimeout(() => {
            const aiMsg: ChatMessageItem = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                content: `Siap! Saya telah mencatat request kamu: "${content}"`,
                timestamp: timeStr,
            };
            setMessages((prev) => [...prev, aiMsg]);
            setIsTyping(false);
        }, 800);
    };

    return {
        messages,
        isTyping,
        sendMessage,
    };
}
