export interface CategoryItem {
  id: number;
  name: string;
  type: "expense" | "income";
  budget_limit: number;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryData {
  data: CategoryItem[];
}

export const dummyCategories: CategoryData = {
  data: [
    {
      id: 1,
      name: "Makanan",
      type: "expense",
      budget_limit: 500000,
      description: "Makanan dan minuman sehari-hari",
      created_at: "2026-09-01T10:00:00Z",
      updated_at: "2026-09-01T10:00:00Z",
    },
    {
      id: 2,
      name: "Transportasi",
      type: "expense",
      budget_limit: 500000,
      description: "Transportasi umum, bensin, parkir, dll",
      created_at: "2026-09-01T10:00:00Z",
      updated_at: "2026-09-01T10:00:00Z",
    },
    {
      id: 3,
      name: "Belanja",
      type: "expense",
      budget_limit: 300000,
      description: "Kebutuhan bulanan, barang, dll",
      created_at: "2026-09-01T10:00:00Z",
      updated_at: "2026-09-01T10:00:00Z",
    },
    {
      id: 4,
      name: "Hiburan",
      type: "expense",
      budget_limit: 200000,
      description: "Nonton, game, hobi, dll",
      created_at: "2026-09-01T10:00:00Z",
      updated_at: "2026-09-01T10:00:00Z",
    },
    {
      id: 5,
      name: "Tagihan",
      type: "expense",
      budget_limit: 300000,
      description: "Listrik, internet, air, dll",
      created_at: "2026-09-01T10:00:00Z",
      updated_at: "2026-09-01T10:00:00Z",
    },
    {
      id: 6,
      name: "Gaji",
      type: "income",
      budget_limit: 0,
      description: "Gaji, bonus, dan pemasukan lainnya",
      created_at: "2026-09-01T10:00:00Z",
      updated_at: "2026-09-01T10:00:00Z",
    },
  ],
};
