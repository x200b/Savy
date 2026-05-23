import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { transactionSchema } from "@/lib/validations";
import { getMonthRange } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));

  const where =
    year && month
      ? (() => {
          const { start, end } = getMonthRange(year, month);
          return { date: { gte: start, lte: end } };
        })()
      : {};

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(transactions);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { amount, type, date, description, categoryId } = parsed.data;
  const transaction = await prisma.transaction.create({
    data: {
      amount,
      type,
      date: new Date(date),
      description,
      categoryId,
      receiptId: body.receiptId,
    },
    include: { category: true },
  });
  return NextResponse.json(transaction, { status: 201 });
}
