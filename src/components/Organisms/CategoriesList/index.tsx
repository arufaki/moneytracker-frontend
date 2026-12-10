import { useState, useMemo } from "react";
import { Search, SearchX, Tag, ChevronDown } from "lucide-react";
import type { CategoryItem } from "../../../data/dummyCategories";
import CategoryCard from "../../Molecules/CategoryCard";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | "expense" | "income">("all");

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch = category.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim());
      const matchesType =
        selectedType === "all" ? true : category.type === selectedType;
      return matchesSearch && matchesType;
    });
  }, [categories, searchQuery, selectedType]);

  const resetFilters = () => {
    setSearchQuery("");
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
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kategori..."
              aria-label="Cari kategori"
              className="w-full min-h-11 pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
          </div>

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
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0ECFC] text-primary">
            <Tag className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Belum ada kategori</p>
            <p className="mt-0.5 text-xs text-gray-500">Tambah kategori pertamamu untuk mulai mencatat transaksi.</p>
          </div>
          {onAddCategory && (
            <button
              type="button"
              onClick={onAddCategory}
              className="mt-1 flex min-h-11 items-center rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
            >
              Tambah Kategori
            </button>
          )}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Tidak ada kategori yang cocok</p>
            <p className="mt-0.5 text-xs text-gray-500">Coba kata kunci atau tipe filter lain.</p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-1 flex min-h-11 items-center rounded-xl border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            Reset Pencarian
          </button>
        </div>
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
