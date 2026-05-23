import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { receiptProcessSchema } from "@/lib/validations";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const receipt = await prisma.receipt.findUnique({
    where: { id },
    include: { transaction: true },
  });
  if (!receipt) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(receipt);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = receiptProcessSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { storeName, purchasedAt, totalAmount, categoryId, description } =
    parsed.data;

  const receipt = await prisma.receipt.update({
    where: { id },
    data: {
      storeName,
      purchasedAt: purchasedAt ? new Date(purchasedAt) : new Date(),
      totalAmount,
      status: "PROCESSED",
    },
  });

  const transaction = await prisma.transaction.create({
    data: {
      amount: totalAmount ?? 0,
      type: "EXPENSE",
      date: purchasedAt ? new Date(purchasedAt) : new Date(),
      description: description ?? storeName ?? "レシート取込",
      categoryId,
      receiptId: receipt.id,
    },
    include: { category: true },
  });

  return NextResponse.json({ receipt, transaction });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.receipt.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
