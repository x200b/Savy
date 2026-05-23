"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, CalendarRange } from "lucide-react";
import {
  buildDashboardQuery,
  type DashboardSearchParams,
  type DashboardView,
} from "@/lib/dashboard-params";
import { cn } from "@/lib/utils";
import { PeriodSelectors } from "@/components/dashboard/PeriodSelectors";
import { MonthSummary } from "@/components/dashboard/MonthSummary";
import { YearSummary } from "@/components/dashboard/YearSummary";
import type { DashboardData } from "@/components/dashboard/types";

const tabs: { id: DashboardView; label: string; icon: typeof CalendarDays }[] =
  [
    { id: "month", label: "月サマリ", icon: CalendarDays },
    { id: "year", label: "年サマリ", icon: CalendarRange },
  ];

export function DashboardShell({
  data,
  view,
  year,
  month,
}: {
  data: DashboardData;
  view: DashboardView;
  year: number;
  month: number;
}) {
  const router = useRouter();

  function navigate(next: Partial<DashboardSearchParams>) {
    const query = buildDashboardQuery({
      view: next.view ?? view,
      year: next.year ?? year,
      month: next.month ?? month,
    });
    router.push(`/dashboard?${query}`);
  }

  const subtitle =
    view === "month"
      ? `${year}年${month}月の家計サマリー`
      : `${year}年の家計サマリー`;

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            ダッシュボード
          </h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
            role="tablist"
          >
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                onClick={() => navigate({ view: id })}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  view === id
                    ? "bg-white text-emerald-700 shadow-sm dark:bg-slate-950 dark:text-emerald-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          <PeriodSelectors
            view={view}
            year={year}
            month={month}
            onYearChange={(y) => navigate({ year: y })}
            onMonthChange={(m) => navigate({ month: m })}
          />
        </div>
      </header>

      <div role="tabpanel">
        {view === "month" ? (
          <MonthSummary data={data} />
        ) : (
          <YearSummary data={data} highlightMonth={month} />
        )}
      </div>
    </div>
  );
}
