/**
 * Hook dasar untuk pemanggilan async (dipakai part-part berikutnya).
 *
 * Pola dari React 19 docs (react.dev/learn/synchronizing-with-effects):
 * cleanup effect membatalkan fetch (AbortController) dan hasil dari
 * request yang sudah dibatalkan diabaikan, jadi tidak ada `setState`
 * setelah unmount dan tidak ada balapan antara dua request berurutan.
 * StrictMode yang memanggil effect dua kali di dev juga aman: fetch
 * pertama dibatalkan saat effect kedua jalan.
 *
 * `isLoading` diinisialisasi dari `immediate` saat render (bukan di
 * effect) supaya effect mount tidak memanggil `setState` sinkron
 * (aturan `react-hooks/set-state-in-effect`).
 */
import { translate } from "../i18n/dictionary";
import { useCallback, useEffect, useRef, useState } from "react";
import { queryCache } from "../lib/api/queryCache";
import { useRealtimeRefresh } from "./useRealtimeRefresh";

export interface UseApiResult<T> {
    data: T | null;
    isLoading: boolean;
    error: string | null;
    /** Jalankan ulang fetcher (membatalkan request yang masih jalan). */
    execute: () => void;
    reset: () => void;
    /** Timpa data dari pemanggil (mis. optimistic update setelah create). */
    setData: (next: T | ((prev: T | null) => T)) => void;
}

export interface UseApiOptions {
    immediate?: boolean;
    /**
     * Prefix resource (mis. `["wallets"]`) yang memicu silent refetch
     * saat di-invalidate, saat window fokus, dan lewat polling.
     * Lihat `useRealtimeRefresh`. Kosong berarti tidak realtime.
     */
    refreshKeys?: string[];
}

export function useApi<T>(
    fetcher: (signal: AbortSignal) => Promise<T>,
    options: UseApiOptions = {},
): UseApiResult<T> {
    const { immediate = true, refreshKeys } = options;
    const [data, setDataState] = useState<T | null>(null);
    const [isLoading, setIsLoading] = useState(immediate);
    const [error, setError] = useState<string | null>(null);
    const controllerRef = useRef<AbortController | null>(null);
    // Fetcher selalu dibaca lewat ref supaya `execute` stabil dan effect
    // tidak jalan ulang tiap kali parent membuat closure baru.
    // Ref TIDAK BOLEH ditulis saat render (aturan react-hooks), sinkron
    // di effect tanpa dep array, yang jalan tiap selesai render.
    const fetcherRef = useRef(fetcher);
    useEffect(() => {
        fetcherRef.current = fetcher;
    });
    // Untuk tahu apakah silent refetch boleh menelan error: kalau data
    // lama sudah tampil, error polling tidak boleh menghapusnya.
    const dataRef = useRef<T | null>(null);
    useEffect(() => {
        dataRef.current = data;
    }, [data]);

    /**
     * Menjalankan fetcher dengan controller yang diberikan. TIDAK
     * memanggil `setState` sinkron, hanya memasang handler async,
     * jadi aman dipanggil dari dalam effect.
     */
    const startFetch = useCallback(
        (controller: AbortController, silent = false) => {
            void fetcherRef
                .current(controller.signal)
                .then((result) => {
                    if (controller.signal.aborted) return;
                    setDataState(result);
                    if (silent) setError(null);
                })
                .catch((err: unknown) => {
                    if (controller.signal.aborted) return;
                    // Silent refetch yang gagal saat data lama tampil:
                    // biarkan data lama, jangan tampilkan error.
                    if (silent && dataRef.current !== null) return;
                    setError(
                        err instanceof Error
                            ? err.message
                            : translate("error.generic"),
                    );
                })
                .finally(() => {
                    if (!controller.signal.aborted) setIsLoading(false);
                });
        },
        [],
    );

    const execute = useCallback(() => {
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        setIsLoading(true);
        setError(null);
        startFetch(controller);
    }, [startFetch]);

    /**
     * Refetch tanpa skeleton: cache resource dibuang dulu secara
     * senyap (tanpa notify, supaya tidak memicu listener lagi) agar
     * tidak kena TTL cache, lalu fetcher jalan di latar belakang.
     */
    const silentRefetch = useCallback(() => {
        for (const key of refreshKeys ?? []) {
            queryCache.invalidate(key, false);
        }
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        startFetch(controller, true);
    }, [refreshKeys, startFetch]);

    useRealtimeRefresh(refreshKeys, silentRefetch);

    useEffect(() => {
        if (!immediate) return undefined;
        const controller = new AbortController();
        controllerRef.current = controller;
        startFetch(controller);
        return () => controllerRef.current?.abort();
    }, [immediate, startFetch]);

    const reset = useCallback(() => {
        controllerRef.current?.abort();
        setDataState(null);
        setError(null);
        setIsLoading(false);
    }, []);

    const setData = useCallback(
        (next: T | ((prev: T | null) => T)) => {
            setDataState((prev) =>
                typeof next === "function"
                    ? (next as (prev: T | null) => T)(prev)
                    : next,
            );
        },
        [],
    );

    return { data, isLoading, error, execute, reset, setData };
}
