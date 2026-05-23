import { getCurrentYearMonth } from "@/lib/utils";

export type DashboardView = "month" | "year";

export type DashboardSearchParams = {
  view: DashboardView;
  year: number;
  month: number;
};

export function parseDashboardParams(
  raw: Record<string, string | string[] | undefined> | undefined
): DashboardSearchParams {
  const { year: defaultYear, month: defaultMonth } = getCurrentYearMonth();
  const viewRaw = pickString(raw?.view);
  const view: DashboardView = viewRaw === "year" ? "year" : "month";

  const year = clampYear(Number(pickString(raw?.year)) || defaultYear);
  const month = clampMonth(Number(pickString(raw?.month)) || defaultMonth);

  return { view, year, month };
}

export function buildDashboardQuery(params: DashboardSearchParams): string {
  const sp = new URLSearchParams();
  sp.set("view", params.view);
  sp.set("year", String(params.year));
  sp.set("month", String(params.month));
  return sp.toString();
}

export function getYearOptions(anchorYear?: number): number[] {
  const current = anchorYear ?? getCurrentYearMonth().year;
  const start = current - 5;
  const end = current + 1;
  return Array.from({ length: end - start + 1 }, (_, i) => start + i).reverse();
}

export function getMonthOptions(): { value: number; label: string }[] {
  return Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: `${i + 1}月`,
  }));
}

function pickString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

function clampYear(year: number): number {
  const current = getCurrentYearMonth().year;
  if (!Number.isFinite(year)) return current;
  return Math.min(Math.max(year, current - 10), current + 1);
}

function clampMonth(month: number): number {
  if (!Number.isFinite(month)) return getCurrentYearMonth().month;
  return Math.min(Math.max(month, 1), 12);
}
