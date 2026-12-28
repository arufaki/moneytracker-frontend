import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    CircleCheck,
    History as HistoryIcon,
    LoaderCircle,
    Search,
    TriangleAlert,
    Undo2,
    X,
} from "lucide-react";
import CancelTransactionDialog from "../components/Organisms/CancelTransactionDialog";
import EmptyState from "../components/Molecules/EmptyState";
import PageHeader from "../components/Molecules/PageHeader";
import SearchInput from "../components/Molecules/SearchInput";
import { getCategoryConfig } from "../constants/categoryConfig";
import { useListFilter } from "../hooks/useListFilter";
import { useRealtimeRefresh } from "../hooks/useRealtimeRefresh";
import { queryCache } from "../lib/api/queryCache";
import { transactionsApi } from "../lib/api/services";
import type {
    TransactionHistoryItem,
    TransactionType,
} from "../lib/api/types";
import {
    formatDayLabel,
    formatTransactionTime,
    isTransferPairCategory,
    signedAmountText,
    transactionDayKey,
    transactionTitle,
} from "../utils/transaction";
import { useDisplaySettings } from "../hooks/useDisplaySettings";
import type { TranslationKey } from "../i18n/dictionary";

const PAGE_SIZE = 20;

type TypeFilter = "all" | TransactionType;

const TYPE_FILTERS: { value: TypeFilter; labelKey: TranslationKey }[] = [
    { value: "all", labelKey: "common.all" },
    { value: "income", labelKey: "common.income" },
    { value: "expense", labelKey: "common.expense" },
];

function errorMessage(err: unknown, fallback: string): string {
    return err instanceof Error && err.message ? err.message : fallback;
}

/** Urutan terbaru dulu: bandingkan waktu, lalu id sebagai penentu seri. */
function isOlderThan(
    item: TransactionHistoryItem,
    boundary: TransactionHistoryItem,
): boolean {
    const itemTime = Date.parse(item.created_at);
    const boundaryTime = Date.parse(boundary.created_at);
    if (
        !Number.isNaN(itemTime) &&
        !Number.isNaN(boundaryTime) &&
        itemTime !== boundaryTime
    ) {
        return itemTime < boundaryTime;
    }
    return item.id < boundary.id;
}

/**
 * Gabungkan halaman pertama hasil refetch realtime dengan daftar yang
 * sudah dimuat, tanpa membuang hasil "Muat lagi". Item lama yang
 * masih lebih baru dari item terakhir halaman pertama tapi tidak ada
 * di halaman pertama berarti sudah dibatalkan di device lain, jadi
 * ikut hilang. Sisanya yang lebih lama dipertahankan.
 */
function mergeFirstPage(
    previous: TransactionHistoryItem[],
    fresh: TransactionHistoryItem[],
): TransactionHistoryItem[] {
    if (fresh.length < PAGE_SIZE) return fresh;
    const freshIds = new Set(fresh.map((item) => item.id));
    const boundary = fresh[fresh.length - 1];
    const tail = previous.filter(
        (item) => !freshIds.has(item.id) && isOlderThan(item, boundary),
    );
    return [...fresh, ...tail];
}

/**
 * Riwayat transaksi dari `GET /api/transactions`, terbaru dulu.
 * Filter tipe dan pencarian bekerja di client atas item yang sudah
 * dimuat. Daftar ikut realtime lewat `useRealtimeRefresh`: invalidate
 * transactions/wallets, window fokus, dan polling 25 detik me-refetch
 * halaman pertama lalu menggabungkannya dengan daftar saat ini.
 */
const History = () => {
    const { t, formatMoney, locale } = useDisplaySettings();
    const [items, setItems] = useState<TransactionHistoryItem[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
    const [cancelTarget, setCancelTarget] =
        useState<TransactionHistoryItem | null>(null);
    const [cancelError, setCancelError] = useState<string | null>(null);
    const [isCancelling, setIsCancelling] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const itemsRef = useRef<TransactionHistoryItem[]>([]);
    useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    const listControllerRef = useRef<AbortController | null>(null);
    const loadMoreControllerRef = useRef<AbortController | null>(null);
    const successBannerRef = useRef<HTMLDivElement>(null);

    // Pola sama seperti useApi: bukan async function, setState hanya di
    // handler promise, jadi effect mount tidak memanggil setState sinkron.
    const loadFirstPage = useCallback((silent: boolean) => {
        listControllerRef.current?.abort();
        const controller = new AbortController();
        listControllerRef.current = controller;
        return transactionsApi
            .list(PAGE_SIZE, 0, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return;
                setItems((previous) =>
                    silent
                        ? mergeFirstPage(previous, response.data)
                        : response.data,
                );
                setTotal(response.total);
                setError(null);
                setHasLoaded(true);
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                // Refetch latar belakang yang gagal tidak menghapus daftar
                // yang sudah tampil.
                if (!silent || itemsRef.current.length === 0) {
                    setError(
                        errorMessage(err, t("history.loadFailed")),
                    );
                    setHasLoaded(true);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });
    }, [t]);

    useEffect(() => {
        void loadFirstPage(false);
        return () => listControllerRef.current?.abort();
    }, [loadFirstPage]);

    useRealtimeRefresh(["transactions", "wallets"], () => {
        void loadFirstPage(true);
    });

    useEffect(() => {
        if (successMessage !== null) successBannerRef.current?.focus();
    }, [successMessage]);

    const loadMore = useCallback(async () => {
        if (isLoadingMore || items.length >= total) return;
        setIsLoadingMore(true);
        setLoadMoreError(null);
        listControllerRef.current?.abort();
        const controller = new AbortController();
        listControllerRef.current = controller;
        loadMoreControllerRef.current = controller;
        try {
            const response = await transactionsApi.list(
                PAGE_SIZE,
                items.length,
                controller.signal,
            );
            if (controller.signal.aborted) return;
            setItems((previous) => {
                const knownIds = new Set(previous.map((item) => item.id));
                const additions = response.data.filter(
                    (item) => !knownIds.has(item.id),
                );
                return [...previous, ...additions];
            });
            setTotal(
                response.data.length === 0 ? items.length : response.total,
            );
        } catch (err: unknown) {
            if (controller.signal.aborted) return;
            setLoadMoreError(
                errorMessage(err, t("history.loadMoreFailed")),
            );
        } finally {
            if (loadMoreControllerRef.current === controller) {
                setIsLoadingMore(false);
            }
        }
    }, [isLoadingMore, items.length, total, t]);

    const searchText = useCallback(
        (item: TransactionHistoryItem) =>
            `${transactionTitle(item)} ${item.category_name} ${item.wallet_name}`,
        [],
    );
    const typeMatches = useCallback(
        (item: TransactionHistoryItem) =>
            typeFilter === "all" || item.type === typeFilter,
        [typeFilter],
    );
    const { searchQuery, setSearchQuery, filteredItems } = useListFilter(
        items,
        searchText,
        typeMatches,
    );

    // Kelompokkan per hari Asia/Jakarta, urutan terbaru dipertahankan.
    // Dihitung ulang dari filteredItems tiap render, jadi load-more,
    // filter, dan cancel otomatis benar. Total heading adalah
    // pengeluaran riil hari itu (transfer antar dompet dikecualikan).
    const dayGroups = useMemo(() => {
        const groups: {
            key: string;
            items: TransactionHistoryItem[];
            expenseTotal: number;
        }[] = [];
        const byKey = new Map<string, (typeof groups)[number]>();
        for (const item of filteredItems) {
            const key = transactionDayKey(item.created_at);
            let group = byKey.get(key);
            if (group === undefined) {
                group = { key, items: [], expenseTotal: 0 };
                byKey.set(key, group);
                groups.push(group);
            }
            group.items.push(item);
            if (
                item.type === "expense" &&
                !isTransferPairCategory(item.category_name)
            ) {
                group.expenseTotal += item.amount;
            }
        }
        return groups;
    }, [filteredItems]);

    const openCancelDialog = (item: TransactionHistoryItem) => {
        setSuccessMessage(null);
        setCancelError(null);
        setCancelTarget(item);
    };

    const closeCancelDialog = useCallback(() => {
        if (isCancelling) return;
        setCancelTarget(null);
        setCancelError(null);
    }, [isCancelling]);

    const confirmCancel = async () => {
        if (cancelTarget === null || isCancelling) return;
        setIsCancelling(true);
        setCancelError(null);
        try {
            const response = await transactionsApi.cancel(cancelTarget.id);
            const cancelledIds =
                response.data.cancelled_ids.length > 0
                    ? response.data.cancelled_ids
                    : [cancelTarget.id];
            const cancelledSet = new Set(cancelledIds);
            setItems((previous) =>
                previous.filter((item) => !cancelledSet.has(item.id)),
            );
            setTotal((previous) =>
                Math.max(0, previous - cancelledIds.length),
            );
            setCancelTarget(null);
            setSuccessMessage(
                t("history.cancelled"),
            );
            // Halaman lain yang terbuka ikut segar lewat subscription.
            queryCache.invalidate("wallets");
            queryCache.invalidate("summary");
            queryCache.invalidate("transactions");
            queryCache.invalidate("categories");
        } catch (err: unknown) {
            setCancelError(
                errorMessage(
                    err,
                    t("history.cancelFailed"),
                ),
            );
        } finally {
            setIsCancelling(false);
        }
    };

    const hasMore = items.length < total;
    const isFilterActive =
        typeFilter !== "all" || searchQuery.trim().length > 0;

    return (
        <div className="space-y-4 sm:space-y-6">
            <PageHeader
                title={t("history.title")}
                subtitle={t("history.subtitle")}
            />

            {successMessage !== null && (
                <div
                    ref={successBannerRef}
                    tabIndex={-1}
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                    <CircleCheck
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                    />
                    <p className="min-w-0 flex-1 leading-relaxed break-words">
                        {successMessage}
                    </p>
                    <button
                        type="button"
                        onClick={() => setSuccessMessage(null)}
                        aria-label={t("common.closeMessage")}
                        className="-my-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div
                    role="group"
                    aria-label={t("history.filterType")}
                    className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
                >
                    {TYPE_FILTERS.map((filter) => {
                        const isActive = typeFilter === filter.value;
                        return (
                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setTypeFilter(filter.value)}
                                className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full px-2 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-4 ${
                                    isActive
                                        ? "bg-primary font-semibold text-white shadow-sm"
                                        : "border border-slate-200 bg-white font-medium text-slate-600 hover:border-primary/40 hover:text-primary active:bg-primary/5"
                                }`}
                            >
                                {t(filter.labelKey)}
                            </button>
                        );
                    })}
                </div>
                <SearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder={t("history.searchPlaceholder")}
                    ariaLabel={t("history.searchLabel")}
                    className="relative w-full lg:w-80"
                />
            </div>

            {isLoading && items.length === 0 ? (
                <div
                    role="status"
                    aria-busy="true"
                    aria-label={t("history.loading")}
                    className="divide-y divide-slate-100 rounded-xl border border-slate-100/80 bg-white shadow-sm"
                >
                    {[0, 1, 2, 3, 4].map((row) => (
                        <div
                            key={row}
                            className="flex items-center gap-3 p-3.5 sm:p-4"
                        >
                            <div className="h-10 w-10 shrink-0 motion-safe:animate-pulse rounded-full bg-slate-100 sm:h-11 sm:w-11" />
                            <div className="min-w-0 flex-1 space-y-2">
                                <div className="h-4 w-2/3 motion-safe:animate-pulse rounded bg-slate-100" />
                                <div className="h-3 w-1/2 motion-safe:animate-pulse rounded bg-slate-100" />
                            </div>
                            <div className="h-4 w-20 shrink-0 motion-safe:animate-pulse rounded bg-slate-100" />
                        </div>
                    ))}
                </div>
            ) : error !== null && items.length === 0 ? (
                <EmptyState
                    icon={
                        <TriangleAlert className="h-6 w-6" aria-hidden="true" />
                    }
                    tone="muted"
                    title={t("history.loadFailedTitle")}
                    subtitle={error}
                    action={{
                        label: t("common.retry"),
                        onClick: () => {
                            setIsLoading(true);
                            void loadFirstPage(false);
                        },
                        variant: "secondary",
                    }}
                />
            ) : hasLoaded && items.length === 0 ? (
                <EmptyState
                    icon={
                        <HistoryIcon className="h-6 w-6" aria-hidden="true" />
                    }
                    tone="primary"
                    title={t("history.emptyTitle")}
                    subtitle={t("history.emptySubtitle")}
                />
            ) : filteredItems.length === 0 ? (
                <EmptyState
                    icon={<Search className="h-6 w-6" aria-hidden="true" />}
                    tone="muted"
                    title={t("history.noResults")}
                    subtitle={t("history.noResultsSubtitle")}
                    action={
                        hasMore
                            ? {
                                  label: t("history.loadMore"),
                                  onClick: () => {
                                      void loadMore();
                                  },
                                  variant: "secondary",
                              }
                            : null
                    }
                />
            ) : (
                <>
                    <div className="space-y-4 sm:space-y-5">
                        {dayGroups.map((group) => (
                            <section key={group.key || "unknown"}>
                                <div className="mb-2 flex items-baseline justify-between gap-3 px-0.5">
                                    <h2 className="font-heading text-sm font-bold text-gray-900 sm:text-base">
                                        {group.key
                                            ? formatDayLabel(
                                                  group.key,
                                                  locale,
                                                  t("common.today"),
                                                  t("common.yesterday"),
                                              )
                                            : t("common.dateUnavailable")}
                                    </h2>
                                    {group.expenseTotal > 0 && (
                                        <span className="shrink-0 text-xs font-semibold whitespace-nowrap text-danger sm:text-sm">
                                            -{formatMoney(group.expenseTotal)}
                                        </span>
                                    )}
                                </div>
                                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100/80 bg-white shadow-sm">
                                    {group.items.map((item) => {
                            const config = getCategoryConfig(
                                item.category_name,
                            );
                            const CategoryIcon = config.icon;
                            const title = transactionTitle(item);
                            return (
                                <li
                                    key={item.id}
                                    className="flex items-start gap-2.5 p-3.5 sm:gap-3 sm:p-4"
                                >
                                    <span
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11 ${config.bg} ${config.text}`}
                                    >
                                        <CategoryIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium break-words text-gray-900 [overflow-wrap:anywhere]">
                                            {title}
                                        </p>
                                        <p className="mt-0.5 text-xs leading-relaxed break-words text-slate-500">
                                            {item.type === "income"
                                                ? t("common.income")
                                                : t("common.expense")}{" "}
                                            • {item.category_name} •{" "}
                                            {item.wallet_name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {formatTransactionTime(
                                                item.created_at,
                                                locale,
                                            )}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end gap-1">
                                        <p
                                            className={`pt-1 font-heading text-sm font-bold whitespace-nowrap sm:text-base ${
                                                item.type === "income"
                                                    ? "text-secondary"
                                                    : "text-danger"
                                            }`}
                                        >
                                            {signedAmountText(item, formatMoney)}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openCancelDialog(item)
                                            }
                                            title={t("history.cancelTitle", { title })}
                                            aria-label={t("history.cancelLabel", { title, amount: signedAmountText(item, formatMoney) })}
                                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-rose-50 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-rose-100"
                                        >
                                            <Undo2
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </li>
                                    );
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>

                    <div className="space-y-3">
                        <p className="text-center text-sm text-slate-500">
                            {isFilterActive
                                ? t("history.showingFiltered", { shown: String(filteredItems.length), loaded: String(items.length) })
                                : t("history.showing", { shown: String(items.length), total: String(total) })}
                        </p>

                        {loadMoreError !== null && (
                            <div
                                role="alert"
                                className="flex flex-col items-center gap-2 text-center"
                            >
                                <p className="flex items-start gap-2 text-sm text-rose-700">
                                    <TriangleAlert
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span className="break-words">
                                        {loadMoreError}
                                    </span>
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        void loadMore();
                                    }}
                                    className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                    {t("common.retry")}
                                </button>
                            </div>
                        )}

                        {hasMore && (
                            <div className="flex justify-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        void loadMore();
                                    }}
                                    disabled={isLoadingMore}
                                    className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isLoadingMore && (
                                        <LoaderCircle
                                            className="h-4 w-4 motion-safe:animate-spin"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {isLoadingMore ? t("history.loadingMore") : t("history.loadMore")}
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}

            <CancelTransactionDialog
                item={cancelTarget}
                isCancelling={isCancelling}
                error={cancelError}
                onClose={closeCancelDialog}
                onConfirm={() => {
                    void confirmCancel();
                }}
            />
        </div>
    );
};

export default History;
