import { recognizeWithOcrSpace } from "@/lib/ocr/ocr-space";
import type { ReceiptOcrResult } from "@/lib/ocr/types";

export type { ReceiptOcrResult } from "@/lib/ocr/types";
export { parseReceiptFields } from "@/lib/ocr/parse-receipt";

function buildDemoOcr(
  originalFileName: string,
  meta?: { width: number; height: number; bytes: number; quality: number }
): ReceiptOcrResult {
  const today = new Date().toISOString().slice(0, 10);
  const metaLine = meta
    ? `保存: WebP ${meta.width}×${meta.height}px / ${Math.round(meta.bytes / 1024)}KB`
    : "";
  return {
    provider: "demo",
    storeName: null,
    purchasedAt: today,
    totalAmount: null,
    rawText: [
      "【デモモード】OCR_SPACE_API_KEY が未設定です",
      "",
      "https://ocr.space/ocrapi から無料 API キーを取得し .env に設定してください",
      "",
      `元ファイル: ${originalFileName}`,
      metaLine,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

/**
 * レシート画像の OCR を実行。
 * OCR_SPACE_API_KEY がある場合は OCR.space（無料枠）、なければデモ応答。
 */
export async function runReceiptOcr(
  imageBuffer: Buffer,
  originalFileName: string,
  imageMeta?: { width: number; height: number; bytes: number; quality: number }
): Promise<ReceiptOcrResult> {
  if (process.env.OCR_SPACE_API_KEY) {
    try {
      return await recognizeWithOcrSpace(imageBuffer, originalFileName);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "OCR failed";
      console.error("[OCR.space]", message);
      throw new Error(`レシートの読み取りに失敗しました: ${message}`);
    }
  }

  console.warn(
    "[OCR] OCR_SPACE_API_KEY が未設定のためデモモードで動作しています"
  );
  return buildDemoOcr(originalFileName, imageMeta);
}
