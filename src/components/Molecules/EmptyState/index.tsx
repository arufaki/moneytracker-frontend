import type { ReactNode } from "react";

export interface EmptyStateAction {
    label: string;
    onClick: () => void;
    variant: "primary" | "secondary";
}

interface EmptyStateProps {
    /** Ikon di dalam lingkaran (mis. `<Wallet className="h-6 w-6" />`). */
    icon: ReactNode;
    /** Warna lingkaran: `primary` (ungu muda) untuk daftar kosong, `muted` (abu) untuk hasil pencarian kosong. */
    tone: "primary" | "muted";
    title: string;
    subtitle: ReactNode;
    /** Tombol aksi. `null`/tidak diisi = tidak ada tombol. */
    action?: EmptyStateAction | null;
}

/**
 * Keadaan kosong (belum ada data / tidak ada hasil pencarian).
 * Dipakai `WalletsList` dan `CategoriesList` yang sebelumnya
 * menduplikasi kerangka empty-state yang identik.
 */
const EmptyState = ({ icon, tone, title, subtitle, action }: EmptyStateProps) => {
    return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
            <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    tone === "primary" ? "bg-[#F0ECFC] text-primary" : "bg-slate-100 text-slate-500"
                }`}
            >
                {icon}
            </div>
            <div>
                <p className="text-sm font-semibold text-gray-900">{title}</p>
                <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
            </div>
            {action && (
                <button
                    type="button"
                    onClick={action.onClick}
                    className={
                        action.variant === "primary"
                            ? "mt-1 flex min-h-11 items-center rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 cursor-pointer"
                            : "mt-1 flex min-h-11 items-center rounded-xl border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                    }
                >
                    {action.label}
                </button>
            )}
        </div>
    );
};

export default EmptyState;
