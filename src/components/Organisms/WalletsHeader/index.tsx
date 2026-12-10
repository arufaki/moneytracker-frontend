import { Plus } from "lucide-react";

interface WalletsHeaderProps {
  onAddWallet?: () => void;
}

const WalletsHeader = ({ onAddWallet }: WalletsHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 mt-0.5">
          Wallets
        </h1>
        <p className="text-xs sm:text-sm font-sans text-gray-500 mt-0.5">
          Kelola semua rekeningmu dalam satu tempat
        </p>
      </div>

      <button
        onClick={onAddWallet}
        className="flex min-h-11 items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-primary/90 transition-colors cursor-pointer self-start sm:self-auto"
      >
        <Plus className="w-4 h-4" />
        <span>Tambah Wallet</span>
      </button>
    </div>
  );
};

export default WalletsHeader;
