import sharp from "sharp";

/** レシート画像の保存設定（WebP） */
export const RECEIPT_IMAGE_CONFIG = {
  /** 長辺の上限（px）— OCR・閲覧に十分な解像度 */
  maxWidth: 1600,
  maxHeight: 2400,
  /** WebP 品質（0–100）。レシート写真は 80 前後がバランス良い */
  webpQuality: 82,
  /** 出力ファイルの目標上限（バイト） */
  maxOutputBytes: 900_000,
  /** アップロード許容の元ファイル上限（バイト） */
  maxInputBytes: 15 * 1024 * 1024,
  minQuality: 52,
} as const;

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "image/avif",
]);

export function isAllowedReceiptMime(mime: string): boolean {
  return ALLOWED_MIME.has(mime) || mime.startsWith("image/");
}

export type CompressedReceiptImage = {
  buffer: Buffer;
  width: number;
  height: number;
  bytes: number;
  quality: number;
};

/**
 * レシート画像を WebP に変換し、解像度・ファイルサイズを抑える。
 * - 長辺を上限以内にリサイズ（拡大しない）
 * - EXIF の向きを補正
 * - 目標サイズを超える場合は品質を段階的に下げる
 */
export async function compressReceiptToWebp(
  input: Buffer
): Promise<CompressedReceiptImage> {
  const meta = await sharp(input).metadata();
  if (!meta.width || !meta.height) {
    throw new Error("INVALID_IMAGE");
  }

  let quality = RECEIPT_IMAGE_CONFIG.webpQuality;
  let buffer: Buffer = Buffer.alloc(0);

  while (quality >= RECEIPT_IMAGE_CONFIG.minQuality) {
    buffer = await sharp(input)
      .rotate()
      .resize({
        width: RECEIPT_IMAGE_CONFIG.maxWidth,
        height: RECEIPT_IMAGE_CONFIG.maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality, effort: 4 })
      .toBuffer();

    if (buffer.length <= RECEIPT_IMAGE_CONFIG.maxOutputBytes) {
      break;
    }
    quality -= 10;
  }

  const outMeta = await sharp(buffer).metadata();

  return {
    buffer,
    width: outMeta.width ?? 0,
    height: outMeta.height ?? 0,
    bytes: buffer.length,
    quality,
  };
}

export function buildReceiptStoredFileName(): string {
  return `${Date.now()}.webp`;
}
