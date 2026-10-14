import { useMemo } from "react";
import CategoriesHeader from "../components/Organisms/CategoriesHeader";
import CategoriesSummary from "../components/Organisms/CategoriesSummary";
import CategoriesList from "../components/Organisms/CategoriesList";
import { dummyCategories } from "../data/dummyCategories";

const Categories = () => {
  const categories = dummyCategories.data;

  const expenseCount = useMemo(
    () => categories.filter((c) => c.type === "expense").length,
    [categories]
  );

  const incomeCount = useMemo(
    () => categories.filter((c) => c.type === "income").length,
    [categories]
  );

  return (
    <div className="space-y-6 pb-8">
      <CategoriesHeader />
      <CategoriesSummary
        expenseCount={expenseCount}
        incomeCount={incomeCount}
      />
      <CategoriesList categories={categories} />
    </div>
  );
};

export default Categories;
