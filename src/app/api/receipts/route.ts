import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runReceiptOcr } from "@/lib/ocr";
import {
  buildReceiptStoredFileName,
  compressReceiptToWebp,
  isAllowedReceiptMime,
  RECEIPT_IMAGE_CONFIG,
} from "@/lib/receipt-image";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET() {
  const receipts = await prisma.receipt.findMany({
    orderBy: { createdAt: "desc" },
    include: { transaction: { include: { category: true } } },
  });
  return NextResponse.json(receipts);
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "ファイルが必要です" }, { status: 400 });
  }

  if (!isAllowedReceiptMime(file.type)) {
    return NextResponse.json(
      { error: "画像ファイルのみアップロードできます" },
      { status: 400 }
    );
  }

  if (file.size > RECEIPT_IMAGE_CONFIG.maxInputBytes) {
    return NextResponse.json(
      {
        error: `ファイルサイズは ${Math.round(RECEIPT_IMAGE_CONFIG.maxInputBytes / 1024 / 1024)}MB 以下にしてください`,
      },
      { status: 400 }
    );
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads", "receipts");
  await mkdir(uploadsDir, { recursive: true });

  const inputBuffer = Buffer.from(await file.arrayBuffer());

  let compressed;
  try {
    compressed = await compressReceiptToWebp(inputBuffer);
  } catch {
    return NextResponse.json(
      { error: "画像の処理に失敗しました。別の画像をお試しください" },
      { status: 400 }
    );
  }

  if (compressed.bytes > 1024 * 1024) {
    return NextResponse.json(
      {
        error:
          "圧縮後も OCR サービスの上限（1MB）を超えています。画質設定を下げてください",
      },
      { status: 400 }
    );
  }

  let ocr;
  try {
    ocr = await runReceiptOcr(compressed.buffer, file.name, {
      width: compressed.width,
      height: compressed.height,
      bytes: compressed.bytes,
      quality: compressed.quality,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "OCR に失敗しました";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  const storedName = buildReceiptStoredFileName();
  const diskPath = path.join(uploadsDir, storedName);
  await writeFile(diskPath, compressed.buffer);

  const receipt = await prisma.receipt.create({
    data: {
      fileName: file.name,
      filePath: `/uploads/receipts/${storedName}`,
      status: "PENDING",
      ocrRawText: ocr.rawText,
      storeName: ocr.storeName,
      purchasedAt: ocr.purchasedAt ? new Date(ocr.purchasedAt) : null,
      totalAmount: ocr.totalAmount,
    },
  });

  return NextResponse.json(
    {
      ...receipt,
      ocrProvider: ocr.provider,
      imageMeta: {
        format: "webp",
        width: compressed.width,
        height: compressed.height,
        bytes: compressed.bytes,
        quality: compressed.quality,
      },
    },
    { status: 201 }
  );
}
