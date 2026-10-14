import { useState, useMemo } from "react";
import { Search, ChevronDown } from "lucide-react";
import type { CategoryItem } from "../../../data/dummyCategories";
import CategoryCard from "../../Molecules/CategoryCard";

interface CategoriesListProps {
  categories: CategoryItem[];
  onMoreClick?: (category: CategoryItem) => void;
  onEdit?: (category: CategoryItem) => void;
  onDelete?: (category: CategoryItem) => void;
}

const CategoriesList = ({
  categories,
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
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kategori..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Type Filter Select */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) =>
                setSelectedType(e.target.value as "all" | "expense" | "income")
              }
              className="appearance-none pl-3 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-700 font-medium cursor-pointer focus:outline-none focus:border-primary transition-colors"
            >
              <option value="all">Semua tipe</option>
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>
            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Cards Grid */}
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

      {filteredCategories.length === 0 && (
        <div className="bg-white rounded-xl p-8 text-center border border-slate-100/80">
          <p className="text-sm text-gray-500">Tidak ada kategori ditemukan.</p>
        </div>
      )}
    </div>
  );
};

export default CategoriesList;
