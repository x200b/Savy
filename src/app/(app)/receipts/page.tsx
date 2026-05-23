import { prisma } from "@/lib/prisma";
import { ReceiptsClient } from "./ReceiptsClient";

export const dynamic = "force-dynamic";

export default async function ReceiptsPage() {
  const [receipts, categories] = await Promise.all([
    prisma.receipt.findMany({
      orderBy: { createdAt: "desc" },
      include: { transaction: { include: { category: true } } },
    }),
    prisma.category.findMany({
      where: { type: "EXPENSE" },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <ReceiptsClient
      initialReceipts={receipts.map((r) => ({
        ...r,
        purchasedAt: r.purchasedAt?.toISOString() ?? null,
        createdAt: r.createdAt.toISOString(),
      }))}
      categories={categories}
    />
  );
}
