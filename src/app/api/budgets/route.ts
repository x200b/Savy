import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { budgetSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));

  const budgets = await prisma.budget.findMany({
    where: year && month ? { year, month } : undefined,
    include: { category: true },
    orderBy: { category: { sortOrder: "asc" } },
  });
  return NextResponse.json(budgets);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = budgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { categoryId, year, month, amount } = parsed.data;
  const budget = await prisma.budget.upsert({
    where: {
      categoryId_year_month: { categoryId, year, month },
    },
    create: { categoryId, year, month, amount },
    update: { amount },
    include: { category: true },
  });
  return NextResponse.json(budget);
}
