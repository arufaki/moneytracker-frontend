export interface ChatMessageItem {
    id: string;
    role: "user" | "ai";
    content: string;
    timestamp: string;
}
