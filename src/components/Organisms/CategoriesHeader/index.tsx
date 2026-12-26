import PageHeader from "../../Molecules/PageHeader";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

interface CategoriesHeaderProps {
  onAddCategory?: () => void;
}

const CategoriesHeader = ({ onAddCategory }: CategoriesHeaderProps) => {
  const { t } = useDisplaySettings();
  return (
    <PageHeader
      title={t("categories.title")}
      subtitle={t("categories.subtitle")}
      actionLabel={t("categories.add")}
      onAction={onAddCategory}
      actionButtonType="button"
    />
  );
};

export default CategoriesHeader;
