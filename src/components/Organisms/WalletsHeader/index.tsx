import PageHeader from "../../Molecules/PageHeader";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface WalletsHeaderProps {
  onAddWallet?: () => void;
}

const WalletsHeader = ({ onAddWallet }: WalletsHeaderProps) => {
  const { t } = useDisplaySettings();
  return (
    <PageHeader
      title={t("wallets.title")}
      subtitle={t("wallets.subtitle")}
      actionLabel={t("wallets.add")}
      onAction={onAddWallet}
    />
  );
};

export default WalletsHeader;
