"use client";

import { useEffect, useState } from "react";
import { Select } from "@/components/ui/Input";
import {
  filterCategoriesByType,
  resolveCategoryIdForType,
  type CategoryWithType,
  type TransactionTypeValue,
} from "@/lib/category-by-type";

type CategoryOption = CategoryWithType & { name: string };

export function TypeCategoryFields({
  categories,
  defaultType = "EXPENSE",
  resetKey,
}: {
  categories: CategoryOption[];
  defaultType?: TransactionTypeValue;
  /** フォームを開き直したときに state をリセットするためのキー */
  resetKey?: number | string;
}) {
  const [type, setType] = useState<TransactionTypeValue>(defaultType);
  const [categoryId, setCategoryId] = useState(() =>
    resolveCategoryIdForType(categories, defaultType)
  );

  const filtered = filterCategoriesByType(categories, type);

  useEffect(() => {
    setType(defaultType);
    setCategoryId(resolveCategoryIdForType(categories, defaultType));
    // resetKey の変化時のみ初期化（フォームを開き直したとき）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  function handleTypeChange(next: TransactionTypeValue) {
    setType(next);
    setCategoryId((prev) =>
      resolveCategoryIdForType(categories, next, prev)
    );
  }

  return (
    <>
      <Select
        name="type"
        label="種別"
        value={type}
        onChange={(e) =>
          handleTypeChange(e.target.value as TransactionTypeValue)
        }
        required
      >
        <option value="EXPENSE">支出</option>
        <option value="INCOME">収入</option>
      </Select>
      <Select
        name="categoryId"
        label="カテゴリ"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        required
        disabled={filtered.length === 0}
      >
        {filtered.length === 0 ? (
          <option value="">カテゴリがありません</option>
        ) : (
          filtered.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))
        )}
      </Select>
    </>
  );
}
