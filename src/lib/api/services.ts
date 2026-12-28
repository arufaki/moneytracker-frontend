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
 * - Profil: objek langsung atau amplop `data`, keduanya diterima
 *   (lihat `unwrapProfile`)
 */
import { getApiBaseUrl, request } from "./client";
import { translate } from "../../i18n/dictionary";
import type {
    AuthTokens,
    Category,
    ChatHistoryMessage,
    ChatResponse,
    CreateCategoryInput,
    CreateWalletInput,
    DataResponse,
    HealthStatus,
    LoginInput,
    MessageResponse,
    CancelTransactionResponse,
    CurrencyRate,
    MonthlySummary,
    Profile,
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
     * `{FRONTEND_URL}/auth-callback?code=<kode sekali pakai>`
     * (tanpa access token di URL dan tanpa cookie refresh di
     * redirect; kode ditukar lewat `googleExchange` di bawah).
     * Dipakai dengan `window.location.href = authApi.googleAuthUrl()`,
     * bukan `fetch` (redirect tidak bisa diikuti fetch biasa).
     */
    googleAuthUrl(): string {
        return `${getApiBaseUrl()}/auth/google`;
    },

    /**
     * Tukar kode sekali pakai dari callback Google jadi sesi:
     * 200 `{ "access_token" }` + cookie refresh HttpOnly diset
     * backend. Kode tidak valid/kedaluwarsa/sudah dipakai dijawab
     * 401 generik `invalid or expired login code`. Header
     * `X-Requested-With` wajib (syarat backend, pola yang sama
     * dengan refresh/logout); Origin dipenuhi fetch same-origin
     * lewat proxy existing, cookie diterima lewat
     * `credentials: 'include'` di `client.ts`.
     */
    async googleExchange(code: string): Promise<AuthTokens> {
        return request<AuthTokens>("/auth/google/exchange", {
            method: "POST",
            body: { code },
            skipAuth: true,
            headers: { "X-Requested-With": "XMLHttpRequest" },
        });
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
     * Pesan natural (maks. 500 karakter) + riwayat maks. 8 pesan
     * sebelumnya sebagai konteks. Rate limit backend 10/menit,
     * 429 diterjemahkan `client.ts` jadi `ApiError` `RATE_LIMITED`.
     */
    async post(
        message: string,
        history: ChatHistoryMessage[] = [],
    ): Promise<ChatResponse> {
        return request<ChatResponse>("/api/chat", {
            method: "POST",
            body: { message, history },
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

    /** Pengeluaran riil satu hari (YYYY-MM-DD, Asia/Jakarta), tanpa transfer. */
    async dailyExpenses(
        date: string,
        signal?: AbortSignal,
    ): Promise<TransactionListResponse> {
        return request<TransactionListResponse>(
            `/api/transactions?date=${date}&limit=100`,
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

/**
 * Respons profil bisa berupa objek profil langsung atau amplop
 * `{ "data": profil }` mengikuti pola endpoint lain. Keduanya
 * diterima; bentuk lain dianggap error supaya UI tidak menampilkan
 * profil kosong seolah-olah berhasil.
 */
function unwrapProfile(raw: unknown): Profile {
    const candidate =
        raw !== null && typeof raw === "object" && "data" in raw
            ? (raw as { data?: unknown }).data
            : raw;
    if (
        candidate === null ||
        typeof candidate !== "object" ||
        typeof (candidate as Profile).name !== "string" ||
        typeof (candidate as Profile).email !== "string"
    ) {
        throw new Error(translate("error.profileUnknown"));
    }
    const profile = candidate as Profile;
    return {
        ...profile,
        avatar_url: safeAvatarUrl(profile.avatar_url),
    };
}

/**
 * Hanya URL http/https yang boleh jadi `src` foto profil. Skema
 * lain (javascript:, data:, blob: dari server, dsb.) dibuang jadi
 * null sehingga UI menampilkan inisial, bukan me-render URL aneh
 * dari data server/user.
 */
function safeAvatarUrl(value: unknown): string | null {
    if (typeof value !== "string" || value === "") return null;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:"
            ? url.href
            : null;
    } catch {
        return null;
    }
}

export const profileApi = {
    async get(signal?: AbortSignal): Promise<Profile> {
        return unwrapProfile(await request<unknown>("/api/profile", { signal }));
    },

    /** Ubah nama (1-100 karakter, divalidasi juga di server). */
    async updateName(name: string): Promise<Profile> {
        return unwrapProfile(
            await request<unknown>("/api/profile", {
                method: "PATCH",
                body: { name },
            }),
        );
    },

    /** Ubah mata uang tampilan saja; nominal tersimpan tetap Rupiah. */
    async updateCurrency(currency: string): Promise<Profile> {
        return unwrapProfile(
            await request<unknown>("/api/profile", {
                method: "PATCH",
                body: { currency },
            }),
        );
    },

    /** Ubah bahasa UI ("id" | "en"). */
    async updateLanguage(language: string): Promise<Profile> {
        return unwrapProfile(
            await request<unknown>("/api/profile", {
                method: "PATCH",
                body: { language },
            }),
        );
    },

    /**
     * Upload foto profil (multipart, field `file`). File sudah
     * di-crop persegi + dikompres di client (maks 512px JPEG).
     * Server menjawab 503 dengan pesan Indonesia bila penyimpanan
     * foto (R2) belum dikonfigurasi; pesan itu diteruskan apa adanya
     * lewat `ApiError` dari client.
     */
    async uploadAvatar(file: File): Promise<Profile> {
        const formData = new FormData();
        formData.append("file", file);
        return unwrapProfile(
            await request<unknown>("/api/profile/avatar", {
                method: "POST",
                body: formData,
                // Upload di koneksi lambat bisa melewati timeout
                // default 15 detik walau file-nya kecil.
                timeoutMs: 30_000,
            }),
        );
    },

    async removeAvatar(): Promise<Profile> {
        return unwrapProfile(
            await request<unknown>("/api/profile/avatar", { method: "DELETE" }),
        );
    },
};

export const currencyApi = {
    /**
     * Kurs IDR -> `to` untuk tampilan. Bentuk respons divalidasi:
     * rate harus angka positif dan pasangan mata uangnya cocok,
     * kalau tidak dianggap gagal supaya UI tetap menampilkan IDR
     * apa adanya, bukan angka konversi yang salah.
     */
    async rate(to: string): Promise<CurrencyRate> {
        const response = await request<DataResponse<CurrencyRate>>(
            `/api/currency/rate?to=${encodeURIComponent(to)}`,
        );
        const data = response?.data;
        if (
            !data ||
            data.from !== "IDR" ||
            data.to !== to ||
            typeof data.rate !== "number" ||
            !Number.isFinite(data.rate) ||
            data.rate <= 0 ||
            typeof data.date !== "string" ||
            typeof data.source !== "string"
        ) {
            throw new Error(translate("error.rateUnknown"));
        }
        return data;
    },
};

/** Health check backend: `{ "status": "ok", "db_status": "connected" }`. */
export async function healthCheck(): Promise<HealthStatus> {
    return request<HealthStatus>("/ping", { skipAuth: true });
}
