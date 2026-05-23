"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { ChartBox } from "@/components/dashboard/ChartBox";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardTitle } from "@/components/ui/Card";
import { formatYen } from "@/lib/utils";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { DashboardData } from "@/components/dashboard/types";

export function YearSummary({
  data,
  highlightMonth,
}: {
  data: DashboardData;
  highlightMonth?: number;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="年間収入"
          value={formatYen(data.yearToDate.income)}
          icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
        />
        <StatCard
          label="年間支出"
          value={formatYen(data.yearToDate.expense)}
          icon={<TrendingDown className="h-5 w-5 text-red-500" />}
        />
        <StatCard
          label="年間収支"
          value={formatYen(data.yearToDate.balance)}
          icon={<Wallet className="h-5 w-5 text-blue-500" />}
        />
      </div>

      <Card>
        <CardTitle>{data.year}年 通年推移</CardTitle>
        <ChartBox className="h-80">
          {({ width, height }) => (
            <ComposedChart
              width={width}
              height={height}
              data={data.yearlyTrend}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                width={56}
                tickFormatter={(v) => `${Math.round(Number(v) / 10000)}万`}
              />
              <Tooltip
                formatter={(v, name) => [
                  formatYen(Number(v)),
                  name === "income"
                    ? "収入"
                    : name === "expense"
                      ? "支出"
                      : "収支",
                ]}
              />
              <Legend
                formatter={(value) =>
                  value === "income"
                    ? "収入"
                    : value === "expense"
                      ? "支出"
                      : "収支"
                }
              />
              <Bar
                dataKey="income"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
              <Bar
                dataKey="expense"
                fill="#f87171"
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
              <Line
                type="monotone"
                dataKey="balance"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </ComposedChart>
          )}
        </ChartBox>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800">
                <th className="py-2 pr-4 font-medium">月</th>
                <th className="py-2 pr-4 font-medium">収入</th>
                <th className="py-2 pr-4 font-medium">支出</th>
                <th className="py-2 font-medium">収支</th>
              </tr>
            </thead>
            <tbody>
              {data.yearlyTrend.map((row) => {
                const isHighlight = highlightMonth === row.month;
                return (
                  <tr
                    key={row.month}
                    className={
                      isHighlight
                        ? "border-b border-slate-100 bg-emerald-50/50 dark:border-slate-800 dark:bg-emerald-950/20"
                        : "border-b border-slate-100 dark:border-slate-800"
                    }
                  >
                    <td className="py-2 pr-4 font-medium">
                      {row.label}
                      {isHighlight && (
                        <span className="ml-2 text-xs text-emerald-600">
                          選択中
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-4 text-emerald-600">
                      {row.income > 0 ? formatYen(row.income) : "—"}
                    </td>
                    <td className="py-2 pr-4 text-red-600">
                      {row.expense > 0 ? formatYen(row.expense) : "—"}
                    </td>
                    <td
                      className={`py-2 font-medium ${
                        row.balance >= 0 ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {row.income > 0 || row.expense > 0
                        ? formatYen(row.balance)
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
