/**
 * Fungsi tipis per resource, masing-masing hanya memanggil `request()`
 * dan mengembalikan data typed. Tidak ada logika bisnis di sini; semua
 * aturan (auth header, refresh, error mapping) tinggal di `client.ts`.
 *
 * Bentuk respons backend (dari `controllers/*_controller.go`):
 * - List/detail/create wallet & kategori: `{ "data": ... }`
 * - Create: 201 `{ "data": ..., "message": "..." }`
 * - Delete kategori: 200 `{ "message": "..." }`
 * - Summary: objek ringkasan langsung (tanpa amplop `data`)
 * - Chat: `ChatResponse` langsung (tanpa amplop `data`)
 */
import { getApiBaseUrl, request } from "./client";
import type {
    AuthTokens,
    Category,
    ChatResponse,
    CreateCategoryInput,
    CreateWalletInput,
    DataResponse,
    HealthStatus,
    LoginInput,
    MessageResponse,
    CancelTransactionResponse,
    MonthlySummary,
    RegisterInput,
    TransactionListResponse,
    Wallet,
} from "./types";

export const authApi = {
    /** 201 `{ "message": "..." }`, lanjut verifikasi email. */
    async register(input: RegisterInput): Promise<MessageResponse> {
        return request<MessageResponse>("/auth/register", {
            method: "POST",
            body: input,
            skipAuth: true,
        });
    },

    /** GET `/auth/verify?token=...` → 200 `{ "message": "..." }`. */
    async verifyEmail(token: string): Promise<MessageResponse> {
        return request<MessageResponse>(
            `/auth/verify?token=${encodeURIComponent(token)}`,
            { skipAuth: true },
        );
    },

    /** 200 `{ "access_token" }` saja; refresh token diset backend sebagai cookie HttpOnly. */
    async login(input: LoginInput): Promise<AuthTokens> {
        return request<AuthTokens>("/auth/login", {
            method: "POST",
            body: input,
            skipAuth: true,
        });
    },

    /** 200 `{ "access_token" }` (di-rotasi). Cookie dikirim otomatis; tanpa body. */
    async refresh(timeoutMs?: number): Promise<AuthTokens> {
        return request<AuthTokens>("/auth/refresh", {
            method: "POST",
            skipAuth: true,
            headers: { "X-Requested-With": "XMLHttpRequest" },
            timeoutMs,
        });
    },

    /** Route terproteksi (butuh access token); refresh token dibaca backend dari cookie. */
    async logout(): Promise<MessageResponse> {
        return request<MessageResponse>("/auth/logout", {
            method: "POST",
            headers: { "X-Requested-With": "XMLHttpRequest" },
        });
    },

    /**
     * URL redirect login Google. Backend merespons 307 ke Google, lalu
     * callback-nya mengarahkan kembali ke
     * `{FRONTEND_URL}/auth-callback?access_token=...` (hanya access
     * token; refresh token diset backend sebagai cookie HttpOnly).
     * Dipakai dengan `window.location.href = authApi.googleAuthUrl()`,
     * bukan `fetch` (redirect tidak bisa diikuti fetch biasa).
     */
    googleAuthUrl(): string {
        return `${getApiBaseUrl()}/auth/google`;
    },
};

export const walletsApi = {
    async list(): Promise<Wallet[]> {
        const response = await request<DataResponse<Wallet[]>>("/api/wallets");
        return response.data;
    },

    async get(id: number): Promise<Wallet> {
        const response = await request<DataResponse<Wallet>>(`/api/wallets/${id}`);
        return response.data;
    },

    async create(input: CreateWalletInput): Promise<Wallet> {
        const response = await request<DataResponse<Wallet>>("/api/wallets", {
            method: "POST",
            body: input,
        });
        return response.data;
    },
};

export const categoriesApi = {
    async list(): Promise<Category[]> {
        const response =
            await request<DataResponse<Category[]>>("/api/categories");
        return response.data;
    },

    async get(id: number): Promise<Category> {
        const response = await request<DataResponse<Category>>(
            `/api/categories/${id}`,
        );
        return response.data;
    },

    /**
     * Hanya `name` + `type`, backend tidak menerima `budget_limit`
     * saat create (lihat `controllers/category_controller.go`).
     */
    async create(input: CreateCategoryInput): Promise<Category> {
        const response = await request<DataResponse<Category>>(
            "/api/categories",
            { method: "POST", body: input },
        );
        return response.data;
    },

    /**
     * Kategori global (bawaan sistem) ditolak backend, pemanggil
     * menampilkan pesan error apa adanya, bukan crash.
     */
    async remove(id: number): Promise<MessageResponse> {
        return request<MessageResponse>(`/api/categories/${id}`, {
            method: "DELETE",
        });
    },
};

export const chatApi = {
    /**
     * Pesan natural (maks. 500 karakter). Rate limit backend 10/menit,
     * 429 diterjemahkan `client.ts` jadi `ApiError` `RATE_LIMITED`.
     */
    async post(message: string): Promise<ChatResponse> {
        return request<ChatResponse>("/api/chat", {
            method: "POST",
            body: { message },
        });
    },
};

export const transactionsApi = {
    /** Riwayat transaksi, terbaru dulu, satu halaman per panggilan. */
    async list(
        limit: number,
        offset: number,
        signal?: AbortSignal,
    ): Promise<TransactionListResponse> {
        return request<TransactionListResponse>(
            `/api/transactions?limit=${limit}&offset=${offset}`,
            { signal },
        );
    },

    /**
     * Batalkan satu transaksi dan kembalikan saldo wallet-nya.
     * Pasangan transfer/top up ikut dibatalkan backend. Error 404/409
     * diterjemahkan `client.ts` jadi `ApiError` berisi pesan backend.
     */
    async cancel(id: number): Promise<CancelTransactionResponse> {
        return request<CancelTransactionResponse>(
            `/api/transactions/${id}`,
            { method: "DELETE" },
        );
    },
};

export const summaryApi = {
    /**
     * `month`/`year` opsional, kalau tidak diisi, backend memakai
     * bulan & tahun berjalan.
     */
    async get(month?: number, year?: number): Promise<MonthlySummary> {
        const params = new URLSearchParams();
        if (month !== undefined) params.set("month", String(month));
        if (year !== undefined) params.set("year", String(year));
        const query = params.toString();
        return request<MonthlySummary>(
            `/api/summary${query ? `?${query}` : ""}`,
        );
    },
};

/** Health check backend: `{ "status": "ok", "db_status": "connected" }`. */
export async function healthCheck(): Promise<HealthStatus> {
    return request<HealthStatus>("/ping", { skipAuth: true });
}
