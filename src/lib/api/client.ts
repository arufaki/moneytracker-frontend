/**
 * Fetch wrapper, SATU-SATUNYA jalan request API ke backend.
 *
 * Semua request (kecuali yang `skipAuth`) otomatis membawa header
 * `Authorization: Bearer <access_token>`. Aturan:
 * - `credentials: 'include'` di semua request: cookie HttpOnly
 *   refresh token dikirim browser otomatis ke `/auth/*`.
 * - Timeout default 15 detik (AbortController); signal pemanggil
 *   digabung, abort pemanggil diteruskan apa adanya, timeout client
 *   dibungkus jadi `ApiError` berkode `TIMEOUT`.
 * - 401 → refresh token sekali lalu retry request yang sama sekali.
 *   Refresh yang bersamaan digabung ke satu promise (dedup).
 *   Refresh memakai cookie (tanpa body) + header `X-Requested-With`.
 * - 429 → `ApiError` berkode `RATE_LIMITED`.
 * - Gagal jaringan → `ApiError` berkode `NETWORK_ERROR` dengan pesan
 *   ramah (tanpa detail internal).
 * - Bentuk error backend: `{ "error": "..." }` (atau
 *   `{ "success": false, "error": "..." }` untuk chat), pesannya
 *   dipakai apa adanya kalau ada.
 */
import type { AuthTokens } from "./types";
import { getAccessToken, setTokens, clearTokens } from "./tokenStore";

export class ApiError extends Error {
    readonly status?: number;
    readonly code: string;

    constructor(
        message: string,
        options: { status?: number; code?: string } = {},
    ) {
        super(message);
        this.name = "ApiError";
        this.status = options.status;
        this.code = options.code ?? "API_ERROR";
    }
}

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export interface RequestOptions {
    method?: HttpMethod;
    /**
     * Body JSON biasa, atau `FormData` untuk upload multipart
     * (mis. avatar). Untuk FormData, header Content-Type TIDAK
     * diset manual supaya browser menulis boundary-nya sendiri.
     */
    body?: unknown;
    signal?: AbortSignal;
    timeoutMs?: number;
    /** Jangan kirim header Authorization (endpoint publik/auth). */
    skipAuth?: boolean;
    /** Header tambahan (mis. `X-Requested-With` untuk refresh/logout). */
    headers?: Record<string, string>;
}

const DEFAULT_TIMEOUT_MS = 15_000;
const REFRESH_TIMEOUT_MS = 10_000;

/**
 * Base URL dari `VITE_API_URL` (lihat `.env.example`).
 * Di Node (smoke test) dibaca dari `process.env.VITE_API_URL`.
 * Mengembalikan "" kalau tidak diisi, `request()` akan gagal dengan
 * pesan yang jelas, bukan request nyasar ke origin yang salah.
 */
export function getApiBaseUrl(): string {
    const viteEnv = (
        import.meta as unknown as { env?: Record<string, string | undefined> }
    ).env;
    const fromVite = viteEnv?.VITE_API_URL;
    if (fromVite) return fromVite.replace(/\/$/, "");
    const nodeEnv = (
        globalThis as unknown as {
            process?: { env?: Record<string, string | undefined> };
        }
    ).process?.env;
    const fromNode = nodeEnv?.VITE_API_URL;
    if (fromNode) return fromNode.replace(/\/$/, "");
    return "";
}

async function parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text) as unknown;
    } catch {
        return text;
    }
}

function extractErrorMessage(data: unknown, fallback: string): string {
    if (data && typeof data === "object" && "error" in data) {
        const message = (data as { error?: unknown }).error;
        if (typeof message === "string" && message.length > 0) return message;
    }
    return fallback;
}

/** Satu refresh yang sedang berjalan, dipakai bersama semua pemanggil. */
let refreshPromise: Promise<AuthTokens> | null = null;

async function refreshAccessToken(): Promise<AuthTokens> {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async (): Promise<AuthTokens> => {
        const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-Requested-With": "XMLHttpRequest",
            },
            signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
        });
        const data = await parseBody(response);
        if (!response.ok) {
            // Refresh token sudah tidak berlaku: bersihkan sesi lokal.
            if (response.status === 401) clearTokens();
            throw new ApiError(
                extractErrorMessage(data, "Sesi sudah berakhir. Silakan login kembali."),
                { status: response.status, code: "UNAUTHORIZED" },
            );
        }
        const tokens = data as AuthTokens;
        setTokens(tokens);
        return tokens;
    })();

    try {
        return await refreshPromise;
    } finally {
        refreshPromise = null;
    }
}

async function requestWithRetry<T>(
    path: string,
    options: RequestOptions,
    retried: boolean,
): Promise<T> {
    const baseUrl = getApiBaseUrl();
    const controller = new AbortController();
    const timeoutId = setTimeout(
        () => controller.abort(),
        options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    );
    const onCallerAbort = (): void => controller.abort();
    if (options.signal?.aborted) controller.abort();
    options.signal?.addEventListener("abort", onCallerAbort, { once: true });

    try {
        const isFormData =
            typeof FormData !== "undefined" && options.body instanceof FormData;
        const headers: Record<string, string> = {
            // FormData: biarkan browser menyetel
            // `multipart/form-data; boundary=...` sendiri.
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...options.headers,
        };
        if (!options.skipAuth) {
            const accessToken = getAccessToken();
            if (accessToken) {
                headers.Authorization = `Bearer ${accessToken}`;
            }
        }

        const response = await fetch(`${baseUrl}${path}`, {
            method: options.method ?? "GET",
            credentials: "include",
            headers,
            body:
                options.body === undefined
                    ? undefined
                    : isFormData
                      ? (options.body as FormData)
                      : JSON.stringify(options.body),
            signal: controller.signal,
        });

        // Token kedaluwarsa: refresh sekali lalu ulangi request yang sama.
        // Endpoint /auth/* tidak di-refresh (login yang 401 = kredensial salah).
        if (
            response.status === 401 &&
            !retried &&
            !options.skipAuth &&
            !path.startsWith("/auth/")
        ) {
            await refreshAccessToken();
            const accessToken = getAccessToken();
            if (accessToken) {
                // Retry dengan token baru (rekursi sekali, `retried: true`).
                return requestWithRetry<T>(path, options, true);
            }
        }

        const data = await parseBody(response);
        if (!response.ok) {
            if (response.status === 429) {
                throw new ApiError(
                    extractErrorMessage(
                        data,
                        "Terlalu banyak permintaan. Coba lagi sebentar lagi.",
                    ),
                    { status: 429, code: "RATE_LIMITED" },
                );
            }
            throw new ApiError(
                extractErrorMessage(
                    data,
                    `Permintaan gagal (HTTP ${response.status}).`,
                ),
                { status: response.status, code: "API_ERROR" },
            );
        }
        return data as T;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        if (error instanceof DOMException && error.name === "AbortError") {
            // Abort dari pemanggil diteruskan apa adanya (bukan error client).
            if (options.signal?.aborted) throw error;
            throw new ApiError(
                "Permintaan ke server kehabisan waktu. Periksa koneksi lalu coba lagi.",
                { code: "TIMEOUT" },
            );
        }
        throw new ApiError(
            "Tidak bisa terhubung ke server. Periksa koneksi internet lalu coba lagi.",
            { code: "NETWORK_ERROR" },
        );
    } finally {
        clearTimeout(timeoutId);
        options.signal?.removeEventListener("abort", onCallerAbort);
    }
}

/**
 * Request typed ke backend. `path` selalu diawali `/`
 * (mis. `/api/wallets`).
 */
export async function request<T>(
    path: string,
    options: RequestOptions = {},
): Promise<T> {
    if (!getApiBaseUrl()) {
        throw new ApiError(
            "VITE_API_URL belum diisi. Tambahkan VITE_API_URL di file .env (lihat .env.example).",
            { code: "MISSING_BASE_URL" },
        );
    }
    return requestWithRetry<T>(path, options, false);
}
