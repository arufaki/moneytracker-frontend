import { useMemo, useState } from "react";

/**
 * Filter daftar berdasarkan teks pencarian (dan predikat tambahan
 * opsional). Dipakai `WalletsList` dan `CategoriesList` yang
 * sebelumnya menduplikasi `searchQuery` + `useMemo` filter yang sama.
 *
 * `searchText` dan `extraFilter` sebaiknya stabil (mis. dibungkus
 * `useCallback` di pemakai) supaya `useMemo` benar-benar mem-filter
 * ulang hanya saat input berubah — penting saat daftar membesar
 * (data berat dari backend): filter jalan di memori tanpa fetch ulang.
 */
export function useListFilter<TItem>(
    items: TItem[],
    searchText: (item: TItem) => string,
    extraFilter?: (item: TItem) => boolean,
) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredItems = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        return items.filter((item) => {
            const matchesSearch = !query || searchText(item).toLowerCase().includes(query);
            const matchesExtra = extraFilter ? extraFilter(item) : true;
            return matchesSearch && matchesExtra;
        });
    }, [items, searchQuery, searchText, extraFilter]);

    const resetSearch = () => setSearchQuery("");

    return { searchQuery, setSearchQuery, filteredItems, resetSearch };
}
