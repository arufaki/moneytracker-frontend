/**
 * DTO 1:1 dari backend Go (moneytracker-backend).
 *
 * Sumber: `models/*.go`, `controllers/*_controller.go`, dan `routes/routes.go`
 * di repo backend. Key JSON dipertahankan snake_case persis seperti yang
 * dikirim backend, tidak ada mapping/camelCase di layer ini.
 *
 * Catatan:
 * - Semua tanggal Go `time.Time` diterima sebagai string ISO 8601.
 * - `Category.budget_limit` ada di respons, tapi endpoint create kategori
 *   TIDAK menerima `budget_limit` (hanya `name` + `type`), lihat
 *   `CreateCategoryInput`.
 * - Profil user login berasal dari `GET /api/profile` (lihat `Profile`);
 *   klaim JWT hanya berisi `user_id` (lihat tokenStore).
 */

export type TransactionType = "income" | "expense";

export type ActionType =
    | "add_transaction"
    | "set_balance"
    | "create_wallet"
    | "delete_wallet";

export type IntentType =
    | "record_transaction"
    | "manage_wallet"
    | "conversation"
    | "query_finance"
    | "cancel_transaction"
    | "unknown";

export interface User {
    id: number;
    email: string;
    name: string;
    google_id?: string;
    is_verified: boolean;
    created_at: string;
    updated_at: string;
}

/**
 * Profil user login dari `/api/profile`. `avatar_url` null bila belum
 * ada foto. `currency` mata uang tampilan (default "IDR"); nominal
 * tersimpan tetap Rupiah. Opsional supaya respons backend lama
 * (tanpa field ini) tetap diterima sebagai IDR.
 */
export interface Profile {
    id: number;
    name: string;
    email: string;
    avatar_url: string | null;
    currency?: string;
    /** Bahasa UI: "id" | "en" (default "id"). */
    language?: string;
    is_verified: boolean;
    created_at: string;
}

/**
 * Kurs tampilan dari `GET /api/currency/rate?to=USD`:
 * `rate` mengalikan nominal IDR menjadi nominal `to`.
 */
export interface CurrencyRate {
    from: string;
    to: string;
    rate: number;
    /** Tanggal kurs, format "YYYY-MM-DD". */
    date: string;
    source: string;
}

export interface Wallet {
    id: number;
    user_id: number;
    name: string;
    balance: number;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    /** null/absent untuk kategori global (bawaan sistem). */
    user_id?: number;
    name: string;
    type: TransactionType;
    budget_limit: number;
    created_at: string;
    updated_at: string;
}

export interface Transaction {
    id: number;
    wallet_id: number;
    wallet: Wallet;
    category_id: number;
    category: Category;
    amount: number;
    type: TransactionType;
    description: string;
    created_at: string;
}

export interface ParsedAction {
    action: ActionType;
    amount?: number;
    balance?: number;
    type?: TransactionType;
    category?: string;
    wallet?: string;
    description?: string;
}

/** Pertanyaan keuangan terstruktur hasil parse AI (intent `query_finance`). */
export interface FinanceQuery {
    kind: string;
    wallet?: string;
    category?: string;
    period?: string;
    limit?: number;
}

export interface ParsedIntent {
    intent: IntentType;
    actions: ParsedAction[];
    /** Balasan percakapan biasa (intent `conversation`). */
    reply?: string;
    /** Pertanyaan keuangan yang dipahami AI (intent `query_finance`). */
    query?: FinanceQuery;
}

/** Satu baris riwayat transaksi dari `GET /api/transactions`. */
export interface TransactionHistoryItem {
    id: number;
    wallet_id: number;
    wallet_name: string;
    category_id: number;
    category_name: string;
    amount: number;
    type: TransactionType;
    description: string;
    created_at: string;
}

/** Respons `GET /api/transactions`, terbaru dulu, dengan total semua baris. */
export interface TransactionListResponse {
    data: TransactionHistoryItem[];
    total: number;
    limit: number;
    offset: number;
}

/**
 * Respons `DELETE /api/transactions/:id`. `cancelled_ids` bisa lebih
 * dari satu untuk pasangan transfer/top up yang ikut dibatalkan.
 */
export interface CancelTransactionResponse {
    success: boolean;
    message: string;
    data: {
        cancelled_ids: number[];
        wallets: Wallet[];
    };
}

/** Satu pesan riwayat chat yang dikirim sebagai konteks ke backend. */
export interface ChatHistoryMessage {
    role: "user" | "assistant";
    /** Dipotong client maks. 500 karakter per pesan. */
    content: string;
}

export interface ChatRequest {
    /** Pesan natural (Bahasa Indonesia), maks. 500 karakter. */
    message: string;
    /** Maks. 8 pesan sebelumnya (user + assistant), urut kronologis. */
    history?: ChatHistoryMessage[];
}

export interface ChatResponse {
    success: boolean;
    message: string;
    transaction?: Transaction;
    transactions?: Transaction[];
    updated_wallet?: Wallet;
    parsed_intent?: ParsedIntent;
}

export interface CategoryBreakdown {
    category_name: string;
    total: number;
    percentage: number;
    budget_limit: number;
    is_over_budget: boolean;
}

export interface MonthlySummary {
    month: number;
    year: number;
    income: number;
    expense: number;
    net_balance: number;
    breakdown: CategoryBreakdown[];
    /**
     * Bulan transaksi pertama user, format "YYYY-MM", atau null bila
     * belum ada transaksi. Opsional supaya respons backend lama (tanpa
     * field ini) tetap diterima; picker bulan memperlakukannya sama
     * seperti null.
     */
    first_transaction_month?: string | null;
    /**
     * Pengeluaran riil per hari, 14 hari berakhir di akhir bulan
     * terpilih atau hari ini (Asia/Jakarta), terlama dulu, hari kosong
     * bernilai 0. Transfer/top up antar dompet tidak dihitung.
     * Opsional supaya respons backend lama tetap diterima.
     */
    daily_expenses?: DailyExpense[];
}

export interface DailyExpense {
    /** Tanggal Asia/Jakarta, format "YYYY-MM-DD". */
    date: string;
    total: number;
}

export interface AuthTokens {
    access_token: string;
    /** Tidak lagi dikirim backend (refresh token hidup di cookie HttpOnly). */
    refresh_token?: string;
}

export interface MessageResponse {
    message: string;
}

export interface RegisterInput {
    email: string;
    name: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface CreateWalletInput {
    name: string;
    balance: number;
}

export interface CreateCategoryInput {
    name: string;
    type: TransactionType;
}

export interface HealthStatus {
    status: string;
    db_status: string;
}

/** Amplop respons list/detail: `{ "data": ... }`, kadang + `message`. */
export interface DataResponse<T> {
    data: T;
    message?: string;
}
