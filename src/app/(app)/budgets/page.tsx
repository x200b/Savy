import { prisma } from "@/lib/prisma";
import { getCurrentYearMonth } from "@/lib/utils";
import { BudgetsClient } from "./BudgetsClient";

export default async function BudgetsPage() {
  const { year, month } = getCurrentYearMonth();
  const [budgets, categories, transactions] = await Promise.all([
    prisma.budget.findMany({
      where: { year, month },
      include: { category: true },
    }),
    prisma.category.findMany({
      where: { type: "EXPENSE" },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.transaction.findMany({
      where: {
        type: "EXPENSE",
        date: {
          gte: new Date(year, month - 1, 1),
          lte: new Date(year, month, 0, 23, 59, 59, 999),
        },
      },
    }),
  ]);

  const spentByCategory = categories.map((cat) => ({
    categoryId: cat.id,
    spent: transactions
      .filter((t) => t.categoryId === cat.id)
      .reduce((s, t) => s + t.amount, 0),
  }));

  return (
    <BudgetsClient
      year={year}
      month={month}
      categories={categories}
      budgets={budgets}
      spentByCategory={spentByCategory}
    />
  );
}
