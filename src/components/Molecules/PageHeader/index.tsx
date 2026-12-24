import { Plus } from "lucide-react";

interface PageHeaderProps {
    title: string;
    subtitle: string;
    /** Label tombol aksi (mis. "Tambah Wallet"). Kosong berarti tanpa tombol, mis. halaman History. */
    actionLabel?: string;
    onAction?: () => void;
    /**
     * Atribut `type` tombol aksi. Hanya di-render kalau diisi.
     * CategoriesHeader memakai `type="button"`, WalletsHeader tidak
     * memakai atribut `type` sama sekali, dan perbedaan itu dipertahankan.
     */
    actionButtonType?: "button";
}

/**
 * Header halaman (judul + deskripsi + tombol tambah).
 * Dipakai `WalletsHeader` dan `CategoriesHeader` yang sebelumnya
 * menduplikasi markup yang identik (hanya teks + `type` tombol
 * yang beda).
 */
const PageHeader = ({ title, subtitle, actionLabel, onAction, actionButtonType }: PageHeaderProps) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">{title}</h1>
                <p className="text-xs sm:text-sm font-sans text-gray-500 mt-0.5">{subtitle}</p>
            </div>

            {actionLabel !== undefined && (
                <button
                    type={actionButtonType}
                    onClick={onAction}
                    className="flex min-h-11 items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-primary/90 transition-colors cursor-pointer self-start sm:self-auto"
                >
                    <Plus className="w-4 h-4" />
                    <span>{actionLabel}</span>
                </button>
            )}
        </div>
    );
};

export default PageHeader;
