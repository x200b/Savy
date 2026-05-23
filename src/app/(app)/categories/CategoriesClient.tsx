"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Plus } from "lucide-react";

type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: string;
};

export function CategoriesClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [categories] = useState(initialCategories);
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"),
        color: fd.get("color"),
        type: fd.get("type"),
      }),
    });
    setShowForm(false);
    router.refresh();
  }

  const expense = categories.filter((c) => c.type === "EXPENSE");
  const income = categories.filter((c) => c.type === "INCOME");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            カテゴリ
          </h1>
          <p className="text-sm text-slate-500">収支の分類を管理</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          カテゴリ追加
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardTitle>新規カテゴリ</CardTitle>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
            <Input name="name" label="名前" required />
            <Input name="color" label="色" type="color" defaultValue="#6366f1" />
            <Select name="type" label="種別" defaultValue="EXPENSE">
              <option value="EXPENSE">支出</option>
              <option value="INCOME">収入</option>
            </Select>
            <Button type="submit" className="sm:col-span-3">
              追加
            </Button>
          </form>
        </Card>
      )}

      <CategoryList title="支出カテゴリ" items={expense} />
      <CategoryList title="収入カテゴリ" items={income} />
    </div>
  );
}

function CategoryList({ title, items }: { title: string; items: Category[] }) {
  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((c) => (
          <div
            key={c.id}
            className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-800"
          >
            <span
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: c.color }}
            />
            <span className="flex-1 font-medium">{c.name}</span>
            <Badge>{c.type === "INCOME" ? "収入" : "支出"}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
