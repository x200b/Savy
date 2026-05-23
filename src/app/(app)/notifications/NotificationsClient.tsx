"use client";

import { useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Bell, Check } from "lucide-react";

const weekDays = [
  "日曜日",
  "月曜日",
  "火曜日",
  "水曜日",
  "木曜日",
  "金曜日",
  "土曜日",
];

type Settings = {
  budgetAlertEnabled: boolean;
  budgetThresholdPercent: number;
  weeklyReportEnabled: boolean;
  reminderEnabled: boolean;
  reminderDayOfWeek: number;
  pushEnabled: boolean;
  emailEnabled: boolean;
  emailAddress: string;
};

export function NotificationsClient({
  initialSettings,
}: {
  initialSettings: Settings;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setLoading(false);
    if (res.ok) setSaved(true);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          通知設定
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          予算アラート・レポート・リマインダーを管理
        </p>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardTitle>予算アラート</CardTitle>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.budgetAlertEnabled}
              onChange={(e) =>
                update("budgetAlertEnabled", e.target.checked)
              }
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            <span className="text-sm">予算の使用率が閾値を超えたら通知</span>
          </label>
          {settings.budgetAlertEnabled && (
            <div className="mt-4">
              <Input
                label="通知する使用率（%）"
                type="number"
                min={50}
                max={100}
                value={settings.budgetThresholdPercent}
                onChange={(e) =>
                  update(
                    "budgetThresholdPercent",
                    Number(e.target.value)
                  )
                }
              />
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>レポート</CardTitle>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.weeklyReportEnabled}
              onChange={(e) =>
                update("weeklyReportEnabled", e.target.checked)
              }
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            <span className="text-sm">週次の支出サマリーを表示（ダッシュボード）</span>
          </label>
        </Card>

        <Card>
          <CardTitle>リマインダー</CardTitle>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.reminderEnabled}
              onChange={(e) => update("reminderEnabled", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            <span className="text-sm">毎週の記録リマインダー（将来: プッシュ通知）</span>
          </label>
          {settings.reminderEnabled && (
            <div className="mt-4">
              <Select
                label="通知曜日"
                value={settings.reminderDayOfWeek}
                onChange={(e) =>
                  update("reminderDayOfWeek", Number(e.target.value))
                }
              >
                {weekDays.map((d, i) => (
                  <option key={i} value={i}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>配信チャネル（将来拡張）</CardTitle>
          <div className="space-y-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.pushEnabled}
                onChange={(e) => update("pushEnabled", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              <span className="text-sm">ブラウザプッシュ通知</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.emailEnabled}
                onChange={(e) => update("emailEnabled", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              <span className="text-sm">メール通知</span>
            </label>
            {settings.emailEnabled && (
              <Input
                label="メールアドレス"
                type="email"
                value={settings.emailAddress}
                onChange={(e) => update("emailAddress", e.target.value)}
                placeholder="you@example.com"
              />
            )}
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={loading}>
            <Bell className="h-4 w-4" />
            {loading ? "保存中..." : "設定を保存"}
          </Button>
          {saved && (
            <span className="flex items-center gap-1 text-sm text-emerald-600">
              <Check className="h-4 w-4" />
              保存しました
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
