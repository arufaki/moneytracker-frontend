import { useCallback, useMemo, useState } from "react";
import { TriangleAlert, X } from "lucide-react";
import CategoriesHeader from "../components/Organisms/CategoriesHeader";
import CategoriesSummary from "../components/Organisms/CategoriesSummary";
import CategoriesList from "../components/Organisms/CategoriesList";
import CategoryFormDialog from "../components/Organisms/CategoryFormDialog";
import type { CategoryFormData } from "../components/Organisms/CategoryFormDialog";
import EmptyState from "../components/Molecules/EmptyState";
import { useApi } from "../hooks/useApi";
import { categoriesApi } from "../lib/api/services";
import { queryCache } from "../lib/api/queryCache";
import type { Category } from "../lib/api/types";
import { useDisplaySettings } from "../hooks/useDisplaySettings";

/**
 * Daftar kategori dari API (`GET /api/categories`), bukan lagi dummy lokal.
 *
 * Backend tidak punya endpoint ubah kategori, jadi aksi Edit lokal dari
 * Fase 1 dihapus. Hapus kategori global (bawaan) ditolak backend;
 * penolakan itu dijelaskan di banner bawah, bukan error generik.
 */
const Categories = () => {
    const { t } = useDisplaySettings();
    const {
        data: categories,
        isLoading,
        error,
        execute: refetchCategories,
        setData: setCategories,
    } = useApi<Category[]>(
        () => queryCache.get("categories:list", () => categoriesApi.list()),
        { refreshKeys: ["categories"] },
    );
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const categoryList = categories ?? [];
    const expenseCount = useMemo(
        () => (categories ?? []).filter((c) => c.type === "expense").length,
        [categories],
    );
    const incomeCount = useMemo(
        () => (categories ?? []).filter((c) => c.type === "income").length,
        [categories],
    );

    const handleCreate = useCallback(
        async (form: CategoryFormData) => {
            const created = await categoriesApi.create(form);
            // Tampilkan langsung: refetch masih jalan, daftar tidak boleh
            // terlihat gagal dengan state lama.
            setCategories((prev) => [...(prev ?? []), created]);
            // Invalidate memicu silent refetch lewat subscription
            // useApi, tidak perlu refetch manual lagi.
            queryCache.invalidate("categories");
            setIsAddOpen(false);
        },
        [setCategories],
    );

    const handleDelete = useCallback(
        async (category: Category) => {
            setDeleteError(null);
            try {
                await categoriesApi.remove(category.id);
            } catch (err: unknown) {
                // Pesan backend "cannot delete global default category"
                // diterjemahkan supaya jelas: kategori bawaan tidak bisa dihapus.
                const message = err instanceof Error ? err.message : "";
                setDeleteError(
                    message.includes("cannot delete global")
                        ? t("categories.builtinDelete")
                        : message || t("categories.deleteFailed"),
                );
                return;
            }
            setCategories((prev) =>
                (prev ?? []).filter((item) => item.id !== category.id),
            );
            // Invalidate memicu silent refetch lewat subscription useApi.
            queryCache.invalidate("categories");
        },
        [setCategories, t],
    );

    return (
        <div className="space-y-4 sm:space-y-6">
            <CategoriesHeader onAddCategory={() => setIsAddOpen(true)} />

            {isLoading && categories === null ? (
                <div
                    role="status"
                    aria-busy="true"
                    aria-label={t("categories.loading")}
                    className="space-y-4"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                        <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                        <div className="h-24 motion-safe:animate-pulse rounded-xl border border-slate-100/80 bg-white" />
                    </div>
                </div>
            ) : error !== null && categories === null ? (
                <EmptyState
                    icon={<TriangleAlert className="h-6 w-6" aria-hidden="true" />}
                    tone="muted"
                    title={t("categories.loadFailed")}
                    subtitle={error}
                    action={{
                        label: t("common.retry"),
                        onClick: refetchCategories,
                        variant: "secondary",
                    }}
                />
            ) : (
                <>
                    <CategoriesSummary
                        expenseCount={expenseCount}
                        incomeCount={incomeCount}
                    />
                    {deleteError !== null && (
                        <div
                            role="alert"
                            className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                        >
                            <span>{deleteError}</span>
                            <button
                                type="button"
                                onClick={() => setDeleteError(null)}
                                aria-label={t("common.closeMessage")}
                                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-500 hover:bg-rose-100"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    )}
                    <CategoriesList
                        categories={categoryList}
                        onAddCategory={() => setIsAddOpen(true)}
                        onDelete={handleDelete}
                    />
                </>
            )}

            <CategoryFormDialog
                open={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onSubmit={handleCreate}
            />
        </div>
    );
};

export default Categories;
