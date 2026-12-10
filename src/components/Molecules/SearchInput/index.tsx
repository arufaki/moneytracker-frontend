import { Search } from "lucide-react";

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    ariaLabel: string;
    /** Kelas wrapper. Default `relative w-full sm:w-64` (dipakai Wallets). */
    className?: string;
}

/**
 * Input pencarian dengan ikon kaca pembesar. Dipakai `WalletsList`
 * dan `CategoriesList` (yang sebelumnya menduplikasi markup input
 * yang identik, hanya placeholder/label yang beda).
 */
const SearchInput = ({
    value,
    onChange,
    placeholder,
    ariaLabel,
    className = "relative w-full sm:w-64",
}: SearchInputProps) => {
    return (
        <div className={className}>
            <Search
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
            />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={ariaLabel}
                className="w-full min-h-11 pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/80 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
        </div>
    );
};

export default SearchInput;
