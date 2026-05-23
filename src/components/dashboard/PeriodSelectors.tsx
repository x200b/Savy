"use client";

import { Select } from "@/components/ui/Input";
import {
  getMonthOptions,
  getYearOptions,
  type DashboardView,
} from "@/lib/dashboard-params";

export function PeriodSelectors({
  view,
  year,
  month,
  onYearChange,
  onMonthChange,
}: {
  view: DashboardView;
  year: number;
  month: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
}) {
  const years = getYearOptions(year);
  const months = getMonthOptions();

  return (
    <div className="flex flex-wrap items-end gap-3">
      <Select
        label="年"
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
        className="w-32"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}年
          </option>
        ))}
      </Select>
      {view === "month" && (
        <Select
          label="月"
          value={month}
          onChange={(e) => onMonthChange(Number(e.target.value))}
          className="w-28"
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}
