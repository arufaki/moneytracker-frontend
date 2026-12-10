import { useState } from "react";

/**
 * Item CRUD minimal. Semua entitas lokal (Wallet, Category) punya
 * `id` + timestamp, jadi satu hook bisa dipakai untuk semuanya.
 */
export interface CrudItem {
    id: number;
    created_at: string;
    updated_at: string;
}

export type CrudDialogState<TItem extends CrudItem> =
    | { mode: "add" | "edit"; item: TItem | null }
    | null;

/**
 * State + aksi CRUD untuk satu daftar entitas.
 *
 * Dipakai Wallets dan Categories yang sebelumnya menduplikasi
 * `DialogState`, `handleSubmit` (add/edit), `handleDelete`, dan
 * perhitungan `nextId` yang identik.
 *
 * Sumber data masih lokal (state React). Siap API (Fase 2):
 * `isLoading` / `error` (+ setter-nya) sudah disediakan di return
 * value, jadi saat `items` diganti pemanggilan API, halaman pemakai
 * tidak perlu refactor — cukup isi `isLoading`/`error` dari hasil
 * fetch dan ganti `handleSubmit`/`handleDelete` dengan pemanggilan
 * API. Hook ini sengaja tidak mem-fetch ulang seluruh daftar:
 * `handleSubmit`/`handleDelete` hanya mengubah satu item di state.
 */
export function useCrudList<TItem extends CrudItem, TForm>(
    initialItems: TItem[],
    options: {
        /** Bentuk item baru dari data form. `now` = ISO timestamp saat submit. */
        createItem: (form: TForm, nextId: number, now: string) => TItem;
        /** Bentuk item setelah edit. Dipanggil dengan item lama + data form. */
        updateItem: (item: TItem, form: TForm) => TItem;
    },
) {
    const [items, setItems] = useState<TItem[]>(initialItems);
    const [dialog, setDialog] = useState<CrudDialogState<TItem>>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const openAdd = () => setDialog({ mode: "add", item: null });
    const openEdit = (item: TItem) => setDialog({ mode: "edit", item });
    const closeDialog = () => setDialog(null);

    const handleSubmit = (form: TForm) => {
        if (dialog?.mode === "edit" && dialog.item) {
            const editedId = dialog.item.id;
            setItems((prev) =>
                prev.map((item) =>
                    item.id === editedId ? options.updateItem(item, form) : item,
                ),
            );
        } else {
            const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
            const now = new Date().toISOString();
            setItems((prev) => [...prev, options.createItem(form, nextId, now)]);
        }
        setDialog(null);
    };

    const handleDelete = (item: TItem) => {
        setItems((prev) => prev.filter((entry) => entry.id !== item.id));
    };

    return {
        items,
        setItems,
        dialog,
        openAdd,
        openEdit,
        closeDialog,
        handleSubmit,
        handleDelete,
        isLoading,
        setIsLoading,
        error,
        setError,
    };
}
