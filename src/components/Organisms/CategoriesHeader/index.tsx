import PageHeader from "../../Molecules/PageHeader";

interface CategoriesHeaderProps {
  onAddCategory?: () => void;
}

const CategoriesHeader = ({ onAddCategory }: CategoriesHeaderProps) => {
  return (
    <PageHeader
      title="Categories"
      subtitle="Kelola kategori pemasukan dan pengeluaranmu"
      actionLabel="Tambah Kategori"
      onAction={onAddCategory}
      actionButtonType="button"
    />
  );
};

export default CategoriesHeader;
