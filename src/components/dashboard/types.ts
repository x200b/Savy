export type DashboardData = {
  year: number;
  month: number;
  expenseTotal: number;
  incomeTotal: number;
  balance: number;
  budgetTotal: number;
  recentTransactions: {
    id: string;
    amount: number;
    type: string;
    date: string;
    description: string | null;
    category: { name: string; color: string };
  }[];
  byCategory: {
    categoryId: string;
    name: string;
    color: string;
    spent: number;
    budget: number;
  }[];
  dailySpending: { date: string; amount: number }[];
  alerts: {
    category: string;
    spent: number;
    budget: number;
    percent: number;
  }[];
  yearlyTrend: {
    month: number;
    label: string;
    income: number;
    expense: number;
    balance: number;
  }[];
  yearToDate: {
    expense: number;
    income: number;
    balance: number;
  };
};
