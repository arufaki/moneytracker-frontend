import { useEffect, useState } from "react";
import { ApiError } from "../lib/api/client";
import { queryCache } from "../lib/api/queryCache";
import { chatApi } from "../lib/api/services";
import type { ChatMessageItem } from "../types/chat";

/** Hitung mundur rate limit: jendela backend 1 menit, tanpa header Retry-After. */
const RATE_LIMIT_COUNTDOWN_SECONDS = 60;

function timeNow(): string {
    const now = new Date();
    return `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
}

/** Terjemahkan error API ke bahasa yang dimengerti user. */
function mapChatError(error: unknown): string {
    if (error instanceof ApiError) {
        if (error.message === "insufficient balance") {
            return "Saldo wallet tidak cukup untuk transaksi ini. Coba jumlah yang lebih kecil atau tambah saldo dulu.";
        }
        if (error.message === "request body too large") {
            return "Pesan terlalu panjang. Maksimal 500 karakter.";
        }
        if (error.code === "RATE_LIMITED") {
            return "Terlalu banyak pesan. Coba lagi.";
        }
        return error.message;
    }
    return "Terjadi kesalahan. Coba lagi sebentar lagi.";
}

export function useChat() {
    const [messages, setMessages] = useState<ChatMessageItem[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [rateLimitCountdown, setRateLimitCountdown] = useState(0);
    const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

    useEffect(() => {
        if (rateLimitCountdown === 0) return;
        const id = setInterval(() => {
            setRateLimitCountdown((n) => Math.max(0, n - 1));
        }, 1000);
        return () => clearInterval(id);
    }, [rateLimitCountdown]);

    const postMessage = async (content: string) => {
        setIsTyping(true);
        try {
            const resp = await chatApi.post(content);
            const aiMsg: ChatMessageItem = {
                id: `ai-${Date.now()}`,
                role: "ai",
                content: resp.message,
                timestamp: timeNow(),
            };
            setMessages((prev) => [...prev, aiMsg]);
            if (resp.success) {
                // Chat bisa membuat/mengubah wallet, kategori, dan transaksi.
                queryCache.invalidate("wallets");
                queryCache.invalidate("categories");
                queryCache.invalidate("summary");
                queryCache.invalidate("transactions");
                setLastFailedMessage(null);
            }
        } catch (err) {
            setError(mapChatError(err));
            setLastFailedMessage(content);
            if (err instanceof ApiError && err.code === "RATE_LIMITED") {
                setRateLimitCountdown(RATE_LIMIT_COUNTDOWN_SECONDS);
            }
        } finally {
            setIsTyping(false);
        }
    };

    const sendMessage = (content: string) => {
        const trimmed = content.trim();
        if (!trimmed || isTyping || rateLimitCountdown > 0) return;
        setError(null);
        setLastFailedMessage(null);
        const userMsg: ChatMessageItem = {
            id: `user-${Date.now()}`,
            role: "user",
            content: trimmed,
            timestamp: timeNow(),
        };
        setMessages((prev) => [...prev, userMsg]);
        void postMessage(trimmed);
    };

    const retryLastMessage = () => {
        if (!lastFailedMessage || isTyping || rateLimitCountdown > 0) return;
        setError(null);
        void postMessage(lastFailedMessage);
    };

    const clearError = () => {
        setError(null);
        setLastFailedMessage(null);
    };

    return {
        messages,
        isTyping,
        sendMessage,
        error,
        rateLimitCountdown,
        retryLastMessage,
        clearError,
    };
}
