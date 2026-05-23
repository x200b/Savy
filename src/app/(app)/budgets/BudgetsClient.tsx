"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatYen } from "@/lib/utils";
import { Save } from "lucide-react";

type Category = { id: string; name: string; color: string };
type Budget = {
  id: string;
  categoryId: string;
  amount: number;
  category: { name: string };
};
type Spent = { categoryId: string; spent: number };

export function BudgetsClient({
  year,
  month,
  categories,
  budgets,
  spentByCategory,
}: {
  year: number;
  month: number;
  categories: Category[];
  budgets: Budget[];
  spentByCategory: Spent[];
}) {
  const router = useRouter();
  const [amounts, setAmounts] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const cat of categories) {
      const b = budgets.find((x) => x.categoryId === cat.id);
      init[cat.id] = b ? String(b.amount) : "";
    }
    return init;
  });
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    for (const cat of categories) {
      const val = amounts[cat.id];
      if (!val || Number(val) <= 0) continue;
      await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: cat.id,
          year,
          month,
          amount: val,
        }),
      });
    }
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            予算設定
          </h1>
          <p className="text-sm text-slate-500">
            {year}年{month}月のカテゴリ別予算
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "保存中..." : "一括保存"}
        </Button>
      </div>

      <Card>
        <CardTitle>カテゴリ別予算</CardTitle>
        <div className="space-y-4">
          {categories.map((cat) => {
            const spent =
              spentByCategory.find((s) => s.categoryId === cat.id)?.spent ?? 0;
            const budget = Number(amounts[cat.id]) || 0;
            const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;

            return (
              <div
                key={cat.id}
                className="grid gap-3 rounded-lg border border-slate-100 p-4 dark:border-slate-800 sm:grid-cols-[1fr_140px_1fr]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="font-medium">{cat.name}</span>
                </div>
                <Input
                  type="number"
                  min={0}
                  placeholder="予算（円）"
                  value={amounts[cat.id]}
                  onChange={(e) =>
                    setAmounts((prev) => ({
                      ...prev,
                      [cat.id]: e.target.value,
                    }))
                  }
                />
                <div className="text-sm text-slate-500">
                  使用: {formatYen(spent)}
                  {budget > 0 && (
                    <span
                      className={
                        pct >= 90 ? " ml-2 text-red-600 font-medium" : " ml-2"
                      }
                    >
                      （{pct}%）
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
