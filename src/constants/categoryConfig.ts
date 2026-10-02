import {
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Gamepad2,
  FileText,
  PiggyBank,
  Folder,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface CategoryStyle {
  color: string;
  icon: LucideIcon;
  bg: string;
  text: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryStyle> = {
  Makanan: {
    color: "#8A6BE0",
    icon: UtensilsCrossed,
    bg: "bg-rose-100/80",
    text: "text-[#F55172]",
  },
  Transportasi: {
    color: "#43B581",
    icon: Car,
    bg: "bg-sky-100/80",
    text: "text-sky-500",
  },
  Belanja: {
    color: "#F47FA8",
    icon: ShoppingBag,
    bg: "bg-amber-100/80",
    text: "text-amber-500",
  },
  Hiburan: {
    color: "#4E65FF",
    icon: Gamepad2,
    bg: "bg-indigo-100/80",
    text: "text-indigo-500",
  },
  Tagihan: {
    color: "#94A3B8",
    icon: FileText,
    bg: "bg-slate-100",
    text: "text-slate-500",
  },
  Tabungan: {
    color: "#10B981",
    icon: PiggyBank,
    bg: "bg-emerald-100/80",
    text: "text-[#43B581]",
  },
};

export const FALLBACK_COLORS = [
  "#8A6BE0",
  "#43B581",
  "#F47FA8",
  "#4E65FF",
  "#94A3B8",
  "#F59E0B",
  "#10B981",
];

export const getCategoryConfig = (name: string, index = 0): CategoryStyle => {
  return (
    CATEGORY_CONFIG[name] || {
      color: FALLBACK_COLORS[index % FALLBACK_COLORS.length],
      icon: Folder,
      bg: "bg-purple-100/80",
      text: "text-[#8A6BE0]",
    }
  );
};
