import { ChevronDown } from "lucide-react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import type { CategoryBreakdown } from "../../../data/dummyDashboard";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CategoryChartProps {
  categories: CategoryBreakdown[];
  totalExpense: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  Makanan: "#8A6BE0",
  Transportasi: "#43B581",
  Belanja: "#F47FA8",
  Hiburan: "#4E65FF",
  Tagihan: "#94A3B8",
};

const FALLBACK_COLORS = ["#8A6BE0", "#43B581", "#F47FA8", "#4E65FF", "#94A3B8", "#F59E0B", "#10B981"];

const CategoryChart = ({ categories, totalExpense }: CategoryChartProps) => {
  const getCategoryColor = (name: string, index: number) => {
    return CATEGORY_COLORS[name] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
  };

  const chartData = {
    labels: categories.map((cat) => cat.category_name),
    datasets: [
      {
        data: categories.map((cat) => cat.total),
        backgroundColor: categories.map((cat, idx) => getCategoryColor(cat.category_name, idx)),
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const chartOptions = {
    cutout: "78%",
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const val = context.raw || 0;
            return ` Rp ${val.toLocaleString("id-ID")}`;
          },
        },
      },
    },
    responsive: true,
    maintainAspectRatio: false,
  };

  const formatRupiah = (val: number) =>
    `Rp ${val.toLocaleString("id-ID")}`;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between h-full">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold font-heading text-gray-900">
          Pengeluaran per Kategori
        </h3>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <span>Bulan Ini</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>
      </div>

      {/* Content Body: Chart + Legend */}
      <div className="flex flex-col lg:flex-row items-center gap-6 flex-1">
        {/* Doughnut Chart with Center Info */}
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 shrink-0 flex items-center justify-center">
          <Doughnut data={chartData} options={chartOptions} />
          
          {/* Center Overlay Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-2">
            <span className="text-sm sm:text-base font-bold font-heading text-gray-900 leading-tight">
              {formatRupiah(totalExpense)}
            </span>
            <span className="text-[11px] font-medium text-gray-400 mt-0.5">
              Total Pengeluaran
            </span>
            <span className="mt-1 px-2 py-0.5 rounded-full bg-rose-50 text-[#F55172] text-[11px] font-semibold inline-flex items-center gap-0.5">
              <span>↗</span> +8%
            </span>
          </div>
        </div>

        {/* Categories Legend List */}
        <div className="w-full flex-1 space-y-3">
          {categories.map((cat, idx) => {
            const color = getCategoryColor(cat.category_name, idx);
            return (
              <div
                key={cat.category_name}
                className="flex items-center justify-between text-xs sm:text-sm font-medium"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-gray-700 truncate">{cat.category_name}</span>
                </div>
                <div className="flex items-center gap-4 text-right shrink-0">
                  <span className="text-gray-600 font-medium">
                    {formatRupiah(cat.total)}
                  </span>
                  <span className="text-gray-400 text-xs min-w-[50px] text-right">
                    {cat.percentage.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryChart;
