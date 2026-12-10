import PageHeader from "../../Molecules/PageHeader";

interface WalletsHeaderProps {
  onAddWallet?: () => void;
}

const WalletsHeader = ({ onAddWallet }: WalletsHeaderProps) => {
  return (
    <PageHeader
      title="Wallets"
      subtitle="Kelola semua rekeningmu dalam satu tempat"
      actionLabel="Tambah Wallet"
      onAction={onAddWallet}
    />
  );
};

export default WalletsHeader;
