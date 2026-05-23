"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DatePicker } from "@/components/ui/DatePicker";
import { TypeCategoryFields } from "@/components/transactions/TypeCategoryFields";
import { Badge } from "@/components/ui/Badge";
import { formatYen, formatDate } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

type Category = {
  id: string;
  name: string;
  type: string;
};

type Transaction = {
  id: string;
  amount: number;
  type: string;
  date: string;
  description: string | null;
  category: { name: string };
  categoryId: string;
};

export function TransactionsClient({
  initialTransactions,
  categories,
  year,
  month,
}: {
  initialTransactions: Transaction[];
  categories: Category[];
  year: number;
  month: number;
}) {
  const router = useRouter();
  const [transactions, setTransactions] = useState(initialTransactions);
  const [showForm, setShowForm] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: fd.get("amount"),
        type: fd.get("type"),
        date: fd.get("date"),
        description: fd.get("description"),
        categoryId: fd.get("categoryId"),
      }),
    });
    setLoading(false);
    if (res.ok) {
      setShowForm(false);
      setFormKey((k) => k + 1);
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("この取引を削除しますか？")) return;
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">取引</h1>
          <p className="text-sm text-slate-500">
            {year}年{month}月の収支記録
          </p>
        </div>
        <Button
          onClick={() => {
            if (!showForm) setFormKey((k) => k + 1);
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          取引を追加
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardTitle>新規取引</CardTitle>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <TypeCategoryFields
              categories={categories}
              resetKey={formKey}
            />
            <Input
              name="amount"
              label="金額（円）"
              type="number"
              min={1}
              required
            />
            <DatePicker
              name="date"
              label="日付"
              resetKey={formKey}
              required
            />
            <Input
              name="description"
              label="メモ"
              className="sm:col-span-2"
              placeholder="例: スーパーで買い物"
            />
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={loading}>
                保存
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
              >
                キャンセル
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <CardTitle>取引一覧</CardTitle>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {transactions.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              取引がありません。上のボタンから追加してください。
            </p>
          ) : (
            transactions.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {t.description || t.category.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(t.date)} · {t.category.name}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p
                      className={
                        t.type === "INCOME"
                          ? "font-semibold text-emerald-600"
                          : "font-semibold"
                      }
                    >
                      {t.type === "INCOME" ? "+" : "-"}
                      {formatYen(t.amount)}
                    </p>
                    <Badge variant={t.type === "INCOME" ? "success" : "default"}>
                      {t.type === "INCOME" ? "収入" : "支出"}
                    </Badge>
                  </div>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
