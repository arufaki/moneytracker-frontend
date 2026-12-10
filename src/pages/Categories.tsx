import { useMemo, useState } from "react";
import CategoriesHeader from "../components/Organisms/CategoriesHeader";
import CategoriesSummary from "../components/Organisms/CategoriesSummary";
import CategoriesList from "../components/Organisms/CategoriesList";
import CategoryFormDialog from "../components/Organisms/CategoryFormDialog";
import type { CategoryFormData } from "../components/Organisms/CategoryFormDialog";
import { dummyCategories } from "../data/dummyCategories";
import type { CategoryItem } from "../data/dummyCategories";

interface DialogState {
    mode: "add" | "edit";
    category: CategoryItem | null;
}

const Categories = () => {
    // State lokal (UI only). Belum tersimpan ke backend; Fase 2 akan
    // mengganti ini dengan pemanggilan API categories.
    const [categories, setCategories] = useState<CategoryItem[]>(dummyCategories.data);
    const [dialog, setDialog] = useState<DialogState | null>(null);

    const expenseCount = useMemo(
        () => categories.filter((c) => c.type === "expense").length,
        [categories]
    );

    const incomeCount = useMemo(
        () => categories.filter((c) => c.type === "income").length,
        [categories]
    );

    const handleSubmit = (data: CategoryFormData) => {
        if (dialog?.mode === "edit" && dialog.category) {
            const editedId = dialog.category.id;
            setCategories((prev) =>
                prev.map((category) =>
                    category.id === editedId
                        ? {
                              ...category,
                              name: data.name,
                              type: data.type,
                              description: data.description || undefined,
                              updated_at: new Date().toISOString(),
                          }
                        : category
                )
            );
        } else {
            const nextId = categories.reduce((max, category) => Math.max(max, category.id), 0) + 1;
            const now = new Date().toISOString();
            setCategories((prev) => [
                ...prev,
                {
                    id: nextId,
                    name: data.name,
                    type: data.type,
                    budget_limit: 0,
                    description: data.description || undefined,
                    created_at: now,
                    updated_at: now,
                },
            ]);
        }
        setDialog(null);
    };

    const handleDelete = (category: CategoryItem) => {
        setCategories((prev) => prev.filter((item) => item.id !== category.id));
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            <CategoriesHeader onAddCategory={() => setDialog({ mode: "add", category: null })} />
            <CategoriesSummary
                expenseCount={expenseCount}
                incomeCount={incomeCount}
            />
            <CategoriesList
                categories={categories}
                onAddCategory={() => setDialog({ mode: "add", category: null })}
                onEdit={(category) => setDialog({ mode: "edit", category })}
                onDelete={handleDelete}
            />
            <CategoryFormDialog
                key={dialog ? `${dialog.mode}-${dialog.category?.id ?? "new"}` : "closed"}
                open={dialog !== null}
                mode={dialog?.mode ?? "add"}
                initial={dialog?.category}
                onClose={() => setDialog(null)}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default Categories;
