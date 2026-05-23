import { prisma } from "@/lib/prisma";
import { getCurrentYearMonth } from "@/lib/utils";
import { TransactionsClient } from "./TransactionsClient";

export default async function TransactionsPage() {
  const { year, month } = getCurrentYearMonth();
  const [transactions, categories] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        date: {
          gte: new Date(year, month - 1, 1),
          lte: new Date(year, month, 0, 23, 59, 59, 999),
        },
      },
      include: { category: true },
      orderBy: { date: "desc" },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <TransactionsClient
      initialTransactions={transactions.map((t) => ({
        ...t,
        date: t.date.toISOString().slice(0, 10),
      }))}
      categories={categories}
      year={year}
      month={month}
    />
  );
}
