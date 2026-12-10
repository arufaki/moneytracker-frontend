import { useCallback, useState } from "react";
import { SearchX, Tag, ChevronDown } from "lucide-react";
import type { CategoryItem } from "../../../data/dummyCategories";
import CategoryCard from "../../Molecules/CategoryCard";
import SearchInput from "../../Molecules/SearchInput";
import EmptyState from "../../Molecules/EmptyState";
import { useListFilter } from "../../../hooks/useListFilter";

interface CategoriesListProps {
  categories: CategoryItem[];
  onAddCategory?: () => void;
  onMoreClick?: (category: CategoryItem) => void;
  onEdit?: (category: CategoryItem) => void;
  onDelete?: (category: CategoryItem) => void;
}

const CategoriesList = ({
  categories,
  onAddCategory,
  onMoreClick,
  onEdit,
  onDelete,
}: CategoriesListProps) => {
  const [selectedType, setSelectedType] = useState<"all" | "expense" | "income">("all");

  const getSearchText = useCallback((category: CategoryItem) => category.name, []);
  const matchType = useCallback(
    (category: CategoryItem) => selectedType === "all" || category.type === selectedType,
    [selectedType],
  );
  const {
    searchQuery,
    setSearchQuery,
    filteredItems: filteredCategories,
    resetSearch,
  } = useListFilter(categories, getSearchText, matchType);

  const resetFilters = () => {
    resetSearch();
    setSelectedType("all");
  };

  return (
    <div className="space-y-4">
      {/* Header controls: Search & Type Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Daftar Kategori
        </h2>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Search Input */}
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari kategori..."
            ariaLabel="Cari kategori"
            className="relative flex-1 sm:w-64"
          />

          {/* Type Filter Select */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) =>
                setSelectedType(e.target.value as "all" | "expense" | "income")
              }
              aria-label="Filter tipe kategori"
              className="appearance-none min-h-11 pl-3 pr-8 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-700 font-medium cursor-pointer focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            >
              <option value="all">Semua tipe</option>
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>
            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {categories.length === 0 ? (
        <EmptyState
          icon={<Tag className="h-6 w-6" aria-hidden="true" />}
          tone="primary"
          title="Belum ada kategori"
          subtitle="Tambah kategori pertamamu untuk mulai mencatat transaksi."
          action={
            onAddCategory
              ? { label: "Tambah Kategori", onClick: onAddCategory, variant: "primary" }
              : null
          }
        />
      ) : filteredCategories.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          tone="muted"
          title="Tidak ada kategori yang cocok"
          subtitle="Coba kata kunci atau tipe filter lain."
          action={{ label: "Reset Pencarian", onClick: resetFilters, variant: "secondary" }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onMoreClick={onMoreClick}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoriesList;
