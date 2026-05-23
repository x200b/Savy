export type TransactionTypeValue = "INCOME" | "EXPENSE";

export type CategoryWithType = {
  id: string;
  type: string;
};

export function filterCategoriesByType<T extends CategoryWithType>(
  categories: T[],
  type: TransactionTypeValue
): T[] {
  return categories.filter((c) => c.type === type);
}

/** 種別に合うカテゴリを返す。現在の選択が合わなければ先頭を選ぶ */
export function resolveCategoryIdForType<T extends CategoryWithType>(
  categories: T[],
  type: TransactionTypeValue,
  currentId?: string
): string {
  const filtered = filterCategoriesByType(categories, type);
  if (currentId && filtered.some((c) => c.id === currentId)) {
    return currentId;
  }
  return filtered[0]?.id ?? "";
}
