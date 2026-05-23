"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ChartBox } from "@/components/dashboard/ChartBox";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatYen, formatDate } from "@/lib/utils";
import { AlertTriangle, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { DashboardData } from "@/components/dashboard/types";

export function MonthSummary({ data }: { data: DashboardData }) {
  const pieData = data.byCategory
    .filter((c) => c.spent > 0)
    .map((c) => ({ name: c.name, value: c.spent, color: c.color }));

  return (
    <div className="space-y-6">
      {data.alerts.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm font-semibold">予算アラート</span>
          </div>
          <ul className="mt-2 space-y-1 text-sm text-amber-900 dark:text-amber-200">
            {data.alerts.map((a) => (
              <li key={a.category}>
                {a.category}: {formatYen(a.spent)} / {formatYen(a.budget)}（
                {a.percent}%）
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="支出"
          value={formatYen(data.expenseTotal)}
          icon={<TrendingDown className="h-5 w-5 text-red-500" />}
        />
        <StatCard
          label="収入"
          value={formatYen(data.incomeTotal)}
          icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
        />
        <StatCard
          label="収支"
          value={formatYen(data.balance)}
          icon={<Wallet className="h-5 w-5 text-blue-500" />}
        />
        <StatCard
          label="予算合計"
          value={formatYen(data.budgetTotal)}
          sub={
            data.budgetTotal > 0
              ? `使用率 ${Math.round((data.expenseTotal / data.budgetTotal) * 100)}%`
              : "未設定"
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>日別支出</CardTitle>
          <ChartBox>
            {({ width, height }) => (
              <BarChart
                width={width}
                height={height}
                data={data.dailySpending}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={48} />
                <Tooltip
                  formatter={(v) => formatYen(Number(v))}
                  labelFormatter={(l) => `${data.month}/${l}`}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ChartBox>
        </Card>

        <Card>
          <CardTitle>カテゴリ別支出</CardTitle>
          {pieData.length > 0 ? (
            <ChartBox>
              {({ width, height }) => (
                <PieChart width={width} height={height}>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={Math.min(90, height / 2 - 16)}
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatYen(Number(v))} />
                </PieChart>
              )}
            </ChartBox>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              今月の支出データがありません
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardTitle>カテゴリ別予算進捗</CardTitle>
        <div className="space-y-4">
          {data.byCategory.length === 0 ? (
            <p className="text-sm text-slate-500">データがありません</p>
          ) : (
            data.byCategory.map((c) => {
              const pct =
                c.budget > 0 ? Math.min((c.spent / c.budget) * 100, 100) : 0;
              return (
                <div key={c.categoryId}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-slate-500">
                      {formatYen(c.spent)}
                      {c.budget > 0 && ` / ${formatYen(c.budget)}`}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${c.budget > 0 ? pct : 0}%`,
                        backgroundColor: pct >= 90 ? "#ef4444" : c.color,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      <Card>
        <CardTitle>最近の取引</CardTitle>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.recentTransactions.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">取引がありません</p>
          ) : (
            data.recentTransactions.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between py-3 first:pt-0"
              >
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {t.description || t.category.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(t.date)} · {t.category.name}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={
                      t.type === "INCOME"
                        ? "font-semibold text-emerald-600"
                        : "font-semibold text-slate-900 dark:text-white"
                    }
                  >
                    {t.type === "INCOME" ? "+" : "-"}
                    {formatYen(t.amount)}
                  </p>
                  <Badge variant={t.type === "INCOME" ? "success" : "default"}>
                    {t.type === "INCOME" ? "収入" : "支出"}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
