import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, TransactionType } from "../src/generated/prisma/client";
import path from "path";

const url =
  process.env.DATABASE_URL ??
  `file:${path.join(process.cwd(), "prisma", "dev.db")}`;
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

const defaultCategories = [
  { name: "食費", icon: "utensils", color: "#f97316", type: TransactionType.EXPENSE, sortOrder: 1 },
  { name: "日用品", icon: "shopping-bag", color: "#8b5cf6", type: TransactionType.EXPENSE, sortOrder: 2 },
  { name: "交通", icon: "car", color: "#3b82f6", type: TransactionType.EXPENSE, sortOrder: 3 },
  { name: "住居", icon: "home", color: "#10b981", type: TransactionType.EXPENSE, sortOrder: 4 },
  { name: "光熱費", icon: "zap", color: "#eab308", type: TransactionType.EXPENSE, sortOrder: 5 },
  { name: "娯楽", icon: "gamepad-2", color: "#ec4899", type: TransactionType.EXPENSE, sortOrder: 6 },
  { name: "医療", icon: "heart-pulse", color: "#ef4444", type: TransactionType.EXPENSE, sortOrder: 7 },
  { name: "その他支出", icon: "more-horizontal", color: "#6b7280", type: TransactionType.EXPENSE, sortOrder: 8 },
  { name: "給与", icon: "wallet", color: "#22c55e", type: TransactionType.INCOME, sortOrder: 10 },
  { name: "副業", icon: "briefcase", color: "#14b8a6", type: TransactionType.INCOME, sortOrder: 11 },
  { name: "その他収入", icon: "trending-up", color: "#64748b", type: TransactionType.INCOME, sortOrder: 12 },
];

async function main() {
  const count = await prisma.category.count();
  if (count === 0) {
    await prisma.category.createMany({ data: defaultCategories });
  }

  await prisma.notificationSetting.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {},
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
