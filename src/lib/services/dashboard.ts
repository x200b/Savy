import { prisma } from "@/lib/prisma";
import { getMonthRange, getYearRange } from "@/lib/utils";

export async function getDashboardData(year: number, month: number) {
  const { start, end } = getMonthRange(year, month);
  const yearRange = getYearRange(year);

  const [transactions, yearTransactions, budgets, categories] = await Promise.all([
    prisma.transaction.findMany({
      where: { date: { gte: start, lte: end } },
      include: { category: true },
      orderBy: { date: "desc" },
    }),
    prisma.transaction.findMany({
      where: { date: { gte: yearRange.start, lte: yearRange.end } },
      select: { date: true, amount: true, type: true },
    }),
    prisma.budget.findMany({
      where: { year, month },
      include: { category: true },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const expenseTotal = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const incomeTotal = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const budgetTotal = budgets.reduce((sum, b) => sum + b.amount, 0);

  const byCategory = categories
    .filter((c) => c.type === "EXPENSE")
    .map((category) => {
      const spent = transactions
        .filter((t) => t.categoryId === category.id && t.type === "EXPENSE")
        .reduce((sum, t) => sum + t.amount, 0);
      const budget = budgets.find((b) => b.categoryId === category.id);
      return {
        categoryId: category.id,
        name: category.name,
        color: category.color,
        spent,
        budget: budget?.amount ?? 0,
      };
    })
    .filter((c) => c.spent > 0 || c.budget > 0);

  const dailySpending = buildDailySpending(transactions, start, end);

  const alerts = await getBudgetAlerts(year, month);
  const yearlyTrend = buildYearlyTrend(yearTransactions, year);
  const yearToDate = yearlyTrend.reduce(
    (acc, m) => ({
      expense: acc.expense + m.expense,
      income: acc.income + m.income,
      balance: acc.balance + m.balance,
    }),
    { expense: 0, income: 0, balance: 0 }
  );

  return {
    year,
    month,
    expenseTotal,
    incomeTotal,
    balance: incomeTotal - expenseTotal,
    budgetTotal,
    recentTransactions: transactions.slice(0, 8),
    byCategory,
    dailySpending,
    alerts,
    yearlyTrend,
    yearToDate,
  };
}

export type YearlyTrendMonth = {
  month: number;
  label: string;
  income: number;
  expense: number;
  balance: number;
};

function buildYearlyTrend(
  transactions: { date: Date; amount: number; type: string }[],
  year: number
): YearlyTrendMonth[] {
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const monthTx = transactions.filter(
      (t) => t.date.getFullYear() === year && t.date.getMonth() + 1 === month
    );
    const income = monthTx
      .filter((t) => t.type === "INCOME")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = monthTx
      .filter((t) => t.type === "EXPENSE")
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      month,
      label: `${month}月`,
      income,
      expense,
      balance: income - expense,
    };
  });
}

function buildDailySpending(
  transactions: { date: Date; amount: number; type: string }[],
  start: Date,
  end: Date
) {
  const days: { date: string; amount: number }[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    const amount = transactions
      .filter(
        (t) =>
          t.type === "EXPENSE" &&
          t.date.toISOString().slice(0, 10) === key
      )
      .reduce((sum, t) => sum + t.amount, 0);
    days.push({ date: key.slice(5), amount });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export async function getBudgetAlerts(year: number, month: number) {
  const settings = await prisma.notificationSetting.findUnique({
    where: { id: "default" },
  });
  if (!settings?.budgetAlertEnabled) return [];

  const { start, end } = getMonthRange(year, month);
  const [budgets, transactions] = await Promise.all([
    prisma.budget.findMany({ where: { year, month }, include: { category: true } }),
    prisma.transaction.findMany({
      where: { date: { gte: start, lte: end }, type: "EXPENSE" },
    }),
  ]);

  const threshold = settings.budgetThresholdPercent / 100;
  const alerts: { category: string; spent: number; budget: number; percent: number }[] = [];

  for (const budget of budgets) {
    const spent = transactions
      .filter((t) => t.categoryId === budget.categoryId)
      .reduce((sum, t) => sum + t.amount, 0);
    if (budget.amount === 0) continue;
    const percent = Math.round((spent / budget.amount) * 100);
    if (spent / budget.amount >= threshold) {
      alerts.push({
        category: budget.category.name,
        spent,
        budget: budget.amount,
        percent,
      });
    }
  }
  return alerts.sort((a, b) => b.percent - a.percent);
}
