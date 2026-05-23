import { getDashboardData } from "@/lib/services/dashboard";
import { parseDashboardParams } from "@/lib/dashboard-params";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  const { view, year, month } = parseDashboardParams(raw);
  const data = await getDashboardData(year, month);

  const serialized = {
    ...data,
    recentTransactions: data.recentTransactions.map((t) => ({
      ...t,
      date: t.date.toISOString(),
    })),
  };

  return (
    <DashboardShell
      data={serialized}
      view={view}
      year={year}
      month={month}
    />
  );
}
