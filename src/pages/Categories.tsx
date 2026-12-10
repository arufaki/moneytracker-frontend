import { useMemo } from "react";
import CategoriesHeader from "../components/Organisms/CategoriesHeader";
import CategoriesSummary from "../components/Organisms/CategoriesSummary";
import CategoriesList from "../components/Organisms/CategoriesList";
import CategoryFormDialog from "../components/Organisms/CategoryFormDialog";
import type { CategoryFormData } from "../components/Organisms/CategoryFormDialog";
import { useCrudList } from "../hooks/useCrudList";
import { dummyCategories } from "../data/dummyCategories";
import type { CategoryItem } from "../data/dummyCategories";

const Categories = () => {
    // State lokal (UI only). Belum tersimpan ke backend; Fase 2 akan
    // mengganti ini dengan pemanggilan API categories.
    const {
        items: categories,
        dialog,
        openAdd,
        openEdit,
        closeDialog,
        handleSubmit,
        handleDelete,
    } = useCrudList<CategoryItem, CategoryFormData>(dummyCategories.data, {
        createItem: (data, nextId, now) => ({
            id: nextId,
            name: data.name,
            type: data.type,
            budget_limit: 0,
            description: data.description || undefined,
            created_at: now,
            updated_at: now,
        }),
        updateItem: (category, data) => ({
            ...category,
            name: data.name,
            type: data.type,
            description: data.description || undefined,
            updated_at: new Date().toISOString(),
        }),
    });

    const expenseCount = useMemo(
        () => categories.filter((c) => c.type === "expense").length,
        [categories]
    );

    const incomeCount = useMemo(
        () => categories.filter((c) => c.type === "income").length,
        [categories]
    );

    return (
        <div className="space-y-4 sm:space-y-6">
            <CategoriesHeader onAddCategory={openAdd} />
            <CategoriesSummary
                expenseCount={expenseCount}
                incomeCount={incomeCount}
            />
            <CategoriesList
                categories={categories}
                onAddCategory={openAdd}
                onEdit={openEdit}
                onDelete={handleDelete}
            />
            <CategoryFormDialog
                key={dialog ? `${dialog.mode}-${dialog.item?.id ?? "new"}` : "closed"}
                open={dialog !== null}
                mode={dialog?.mode ?? "add"}
                initial={dialog?.item}
                onClose={closeDialog}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default Categories;
