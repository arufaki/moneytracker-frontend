/**
 * Satu mekanisme refresh realtime bersama untuk `useApi` dan halaman
 * History, supaya tiap halaman tidak memasang listener sendiri-sendiri:
 *
 * - `queryCache.invalidate(prefix)` yang cocok dengan `refreshKeys`
 *   memicu refresh (mis. chat membuat transaksi, halaman yang sedang
 *   terbuka langsung ikut berubah).
 * - Window kembali fokus / tab kembali terlihat memicu refresh,
 *   menutup perubahan dari device lain saat tab ditinggal.
 * - Polling tiap 25 detik, hanya saat tab terlihat.
 *
 * Trigger yang datang berurutan dalam satu tick (mis. invalidate
 * "transactions" lalu "wallets" setelah pembatalan) digabung jadi
 * satu refresh saja. Semua listener dan interval dibersihkan saat
 * unmount. `refreshKeys` kosong berarti mekanisme ini nonaktif.
 */
import { useEffect, useRef } from "react";
import { queryCache } from "../lib/api/queryCache";

const POLLING_INTERVAL_MS = 25_000;

function matchesPrefix(prefix: string, refreshKey: string): boolean {
    return (
        prefix === refreshKey ||
        prefix.startsWith(`${refreshKey}:`) ||
        refreshKey.startsWith(`${prefix}:`)
    );
}

export function useRealtimeRefresh(
    refreshKeys: string[] | undefined,
    onRefresh: () => void,
): void {
    // Dibaca lewat ref supaya listener cukup dipasang sekali dan
    // selalu memakai keys/callback render terakhir. Ref ditulis di
    // effect, bukan saat render (aturan react-hooks).
    const refreshKeysRef = useRef(refreshKeys);
    const onRefreshRef = useRef(onRefresh);
    useEffect(() => {
        refreshKeysRef.current = refreshKeys;
        onRefreshRef.current = onRefresh;
    });

    const enabled = refreshKeys !== undefined && refreshKeys.length > 0;

    useEffect(() => {
        if (!enabled) return undefined;

        let pendingId: number | undefined;
        const scheduleRefresh = () => {
            if (pendingId !== undefined) return;
            pendingId = window.setTimeout(() => {
                pendingId = undefined;
                onRefreshRef.current();
            }, 0);
        };

        const unsubscribe = queryCache.subscribe((prefix) => {
            const keys = refreshKeysRef.current ?? [];
            if (keys.some((key) => matchesPrefix(prefix, key))) {
                scheduleRefresh();
            }
        });

        const onFocus = () => scheduleRefresh();
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") scheduleRefresh();
        };
        window.addEventListener("focus", onFocus);
        document.addEventListener("visibilitychange", onVisibilityChange);

        const intervalId = window.setInterval(() => {
            if (document.visibilityState === "visible") scheduleRefresh();
        }, POLLING_INTERVAL_MS);

        return () => {
            unsubscribe();
            window.removeEventListener("focus", onFocus);
            document.removeEventListener(
                "visibilitychange",
                onVisibilityChange,
            );
            window.clearInterval(intervalId);
            if (pendingId !== undefined) window.clearTimeout(pendingId);
        };
    }, [enabled]);
}
