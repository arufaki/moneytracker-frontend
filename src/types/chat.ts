export type ChatCardType = 'transaction' | 'balance' | 'summary';

export interface TransactionCardData {
    type: 'transaction';
    title: string;
    amount: string;
    category: string;
    wallet: string;
    date: string;
    balanceAfter: string;
    badgeText?: string;
}

export interface BalanceCardData {
    type: 'balance';
    title: string;
    amount: string;
    wallet: string;
}

export interface SummaryCardData {
    type: 'summary';
    title: string;
    category: string;
    amount: string;
    percentage?: string;
}

export type ChatCardData = TransactionCardData | BalanceCardData | SummaryCardData;

export interface ChatMessageItem {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: string;
    card?: ChatCardData;
}
