export interface CategoryBreakdown {
  category_name: string;
  total: number;
  percentage: number;
  budget_limit: number;
  is_over_budget: boolean;
}

export interface SummaryData {
  month: number;
  year: number;
  income: number;
  expense: number;
  net_balance: number;
  // TODO: replace when API provides growth data
  income_growth_percentage?: number;
  expense_growth_percentage?: number;
  net_balance_growth_percentage?: number;
  breakdown: CategoryBreakdown[];
}

export interface WalletItem {
  id: number;
  name: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface WalletData {
  data: WalletItem[];
}

export const dummySummary: SummaryData = {
  month: 9,
  year: 2026,
  income: 2900000,
  expense: 1403000,
  net_balance: 2482000,
  income_growth_percentage: 12,
  expense_growth_percentage: 8,
  net_balance_growth_percentage: 15,
  breakdown: [
    {
      category_name: "Makanan",
      total: 800000,
      percentage: 53.33,
      budget_limit: 500000,
      is_over_budget: true,
    },
    {
      category_name: "Transportasi",
      total: 300000,
      percentage: 20.0,
      budget_limit: 500000,
      is_over_budget: false,
    },
    {
      category_name: "Belanja",
      total: 200000,
      percentage: 13.33,
      budget_limit: 300000,
      is_over_budget: false,
    },
    {
      category_name: "Hiburan",
      total: 150000,
      percentage: 10.0,
      budget_limit: 200000,
      is_over_budget: false,
    },
    {
      category_name: "Tagihan",
      total: 50000,
      percentage: 3.33,
      budget_limit: 300000,
      is_over_budget: false,
    },
  ],
};

export const dummyWallets: WalletData = {
  data: [
    {
      id: 1,
      name: "Cash",
      balance: 1000000,
      created_at: "2026-09-30T15:06:54.54541Z",
      updated_at: "2026-10-01T16:22:34.198779Z",
    },
    {
      id: 2,
      name: "GoPay",
      balance: 835000,
      created_at: "2026-09-30T15:20:29.465474Z",
      updated_at: "2026-10-01T16:23:48.622132Z",
    },
    {
      id: 3,
      name: "BCA",
      balance: 500000,
      created_at: "2026-09-30T15:30:00.000000Z",
      updated_at: "2026-10-01T16:25:00.000000Z",
    },
    {
      id: 4,
      name: "Dana",
      balance: 147000,
      created_at: "2026-09-30T15:40:00.000000Z",
      updated_at: "2026-10-01T16:30:00.000000Z",
    },
  ],
};
