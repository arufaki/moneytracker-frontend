/**
 * Cache in-memory + dedup request.
 *
 * Dipakai part-part berikutnya untuk data yang dibaca jauh lebih sering
 * daripada berubah (daftar wallet/kategori, ringkasan bulanan):
 * - `get()` mengembalikan cache yang masih segar; kalau ada request
 *   yang sama sedang berjalan, promise-nya dipakai bersama (tidak ada
 *   fetch ganda untuk satu resource).
 * - `invalidate()` menghapus cache per resource, dipanggil setelah
 *   create/delete supaya daftar berikutnya di-fetch ulang.
 * - Error TIDAK di-cache; request gagal berikutnya mencoba lagi.
 *
 * Key memakai format `resource:detail` (mis. `wallets:list`,
 * `summary:2026:12`) supaya `invalidate("wallets")` menghapus semua
 * key wallet sekaligus. TTL default 60 detik, jendela staleness yang
 * bisa diterima untuk daftar; data yang harus segar (saldo saat
 * checkout dsb.) tidak lewat cache ini.
 */
interface CacheEntry {
    data: unknown;
    expiresAt: number;
}

const entries = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();
const listeners = new Set<(prefix: string) => void>();

export const DEFAULT_CACHE_TTL_MS = 60_000;

function matchesKey(key: string, keyOrPrefix: string): boolean {
    return key === keyOrPrefix || key.startsWith(`${keyOrPrefix}:`);
}

export const queryCache = {
    get<T>(
        key: string,
        fetcher: () => Promise<T>,
        ttlMs: number = DEFAULT_CACHE_TTL_MS,
    ): Promise<T> {
        const cached = entries.get(key);
        if (cached && cached.expiresAt > Date.now()) {
            return Promise.resolve(cached.data as T);
        }

        const pending = inflight.get(key);
        if (pending) return pending as Promise<T>;

        const promise = fetcher().then((data) => {
            // Hanya simpan kalau tidak ada invalidasi di tengah jalan:
            // `invalidate()` menghapus key dari `inflight`, jadi hasil
            // fetch yang sudah basi tidak mengisi ulang cache.
            if (inflight.get(key) === promise) {
                entries.set(key, { data, expiresAt: Date.now() + ttlMs });
            }
            return data;
        });
        inflight.set(key, promise);
        // Bersihkan jejak in-flight apa pun hasilnya; error tidak di-cache.
        // `.catch` di sini hanya untuk rantai pembersih, error tetap
        // diteruskan ke pemanggil lewat `promise` yang dikembalikan.
        void promise
            .catch(() => undefined)
            .finally(() => {
                if (inflight.get(key) === promise) inflight.delete(key);
            });
        return promise;
    },

    /**
     * Dengarkan invalidasi resource (mis. `"wallets"` setelah chat
     * membuat wallet). Mengembalikan fungsi unsubscribe.
     */
    subscribe(listener: (prefix: string) => void): () => void {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    },

    /**
     * Hapus cache per resource dan beri tahu subscriber supaya data
     * yang sedang tampil di-refetch tanpa refresh manual.
     * `notify: false` hanya membuang cache tanpa memicu listener,
     * dipakai sebelum silent refetch agar tidak terjadi loop.
     */
    invalidate(keyOrPrefix: string, notify = true): void {
        for (const key of [...entries.keys()]) {
            if (matchesKey(key, keyOrPrefix)) entries.delete(key);
        }
        for (const key of [...inflight.keys()]) {
            if (matchesKey(key, keyOrPrefix)) inflight.delete(key);
        }
        if (notify) {
            for (const listener of [...listeners]) listener(keyOrPrefix);
        }
    },

    /**
     * Isi/timpa cache dari hasil mutasi yang sudah membawa data
     * terbaru (mis. profil setelah PATCH), supaya pembaca berikutnya
     * langsung melihat data baru tanpa refetch. Tidak men-notify
     * subscriber: pemanggil yang sedang tampil memperbarui state-nya
     * sendiri dari respons yang sama.
     */
    set<T>(key: string, data: T, ttlMs: number = DEFAULT_CACHE_TTL_MS): void {
        entries.set(key, { data, expiresAt: Date.now() + ttlMs });
        inflight.delete(key);
    },

    /** Alias `invalidate(prefix, false)`: buang cache, tanpa notify. */
    invalidateSilent(keyOrPrefix: string): void {
        queryCache.invalidate(keyOrPrefix, false);
    },

    clear(): void {
        entries.clear();
        inflight.clear();
    },
};
