import { useEffect, useState } from "react";
import { ApiError } from "../lib/api/client";
import { queryCache } from "../lib/api/queryCache";
import { chatApi } from "../lib/api/services";
import type { ChatHistoryMessage } from "../lib/api/types";
import type { ChatMessageItem } from "../types/chat";

/** Hitung mundur rate limit: jendela backend 1 menit, tanpa header Retry-After. */
const RATE_LIMIT_COUNTDOWN_SECONDS = 60;

/** Konteks yang dikirim ke backend: maks. 8 pesan, 500 karakter per pesan. */
const HISTORY_MAX_MESSAGES = 8;
const HISTORY_MAX_CONTENT_LENGTH = 500;

/**
 * Riwayat untuk backend dari pesan-pesan sebelumnya di state chat.
 * Sapaan pembuka tidak ada di state ini (hanya tampilan state kosong
 * di ChatSidebar), jadi tidak pernah ikut terkirim sebagai konteks.
 */
function buildHistory(messages: ChatMessageItem[]): ChatHistoryMessage[] {
    return messages.slice(-HISTORY_MAX_MESSAGES).map((message) => ({
        role: message.role === "ai" ? "assistant" : "user",
        content: message.content.slice(0, HISTORY_MAX_CONTENT_LENGTH),
    }));
}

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
    // Riwayat ikut disimpan supaya retry mengirim konteks yang sama
    // persis seperti percobaan pertama, bukan riwayat yang sudah
    // memuat pesan gagal itu sendiri.
    const [lastFailedMessage, setLastFailedMessage] = useState<{
        content: string;
        history: ChatHistoryMessage[];
    } | null>(null);

    useEffect(() => {
        if (rateLimitCountdown === 0) return;
        const id = setInterval(() => {
            setRateLimitCountdown((n) => Math.max(0, n - 1));
        }, 1000);
        return () => clearInterval(id);
    }, [rateLimitCountdown]);

    const postMessage = async (content: string, history: ChatHistoryMessage[]) => {
        setIsTyping(true);
        try {
            const resp = await chatApi.post(content, history);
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
            setLastFailedMessage({ content, history });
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
        // `messages` di sini masih pesan-pesan sebelumnya (pesan baru
        // belum masuk state), jadi riwayat tidak memuat pesan ini.
        void postMessage(trimmed, buildHistory(messages));
    };

    const retryLastMessage = () => {
        if (!lastFailedMessage || isTyping || rateLimitCountdown > 0) return;
        setError(null);
        void postMessage(lastFailedMessage.content, lastFailedMessage.history);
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
