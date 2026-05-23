import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const transaction = await prisma.transaction.findUnique({
    where: { id },
    select: { receiptId: true },
  });

  await prisma.$transaction(async (tx) => {
    await tx.transaction.delete({ where: { id } });
    if (transaction?.receiptId) {
      await tx.receipt.update({
        where: { id: transaction.receiptId },
        data: { status: "DELETED" },
      });
    }
  });

  return NextResponse.json({ ok: true });
}
