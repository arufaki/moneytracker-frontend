import { useMemo } from "react";
import WalletsHeader from "../components/Organisms/WalletsHeader";
import WalletsSummary from "../components/Organisms/WalletsSummary";
import WalletsList from "../components/Organisms/WalletsList";
import { dummyWallets } from "../data/dummyDashboard";

const Wallets = () => {
  const wallets = dummyWallets.data;

  const totalBalance = useMemo(
    () => wallets.reduce((acc, curr) => acc + curr.balance, 0),
    [wallets]
  );

  return (
    <div className="space-y-6 pb-8">
      <WalletsHeader />
      <WalletsSummary totalBalance={totalBalance} walletCount={wallets.length} />
      <WalletsList wallets={wallets} />
    </div>
  );
};

export default Wallets;
