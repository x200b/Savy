import { parseReceiptFields } from "@/lib/ocr/parse-receipt";
import type { ReceiptOcrResult } from "@/lib/ocr/types";

type OcrSpaceResponse = {
  IsErroredOnProcessing?: boolean;
  ErrorMessage?: string | string[];
  OCRExitCode?: number;
  ParsedResults?: { ParsedText?: string }[];
};

export async function recognizeWithOcrSpace(
  imageBuffer: Buffer,
  fileName: string
): Promise<ReceiptOcrResult> {
  const apiKey = process.env.OCR_SPACE_API_KEY;
  if (!apiKey) {
    throw new Error("OCR_SPACE_API_KEY is not configured");
  }

  const endpoint =
    process.env.OCR_SPACE_API_URL ?? "https://api.ocr.space/parse/image";
  const language = process.env.OCR_SPACE_LANGUAGE ?? "jpn";
  const engine = process.env.OCR_SPACE_OCR_ENGINE ?? "2";

  const body = new FormData();
  body.append(
    "file",
    new Blob([new Uint8Array(imageBuffer)], { type: "image/webp" }),
    fileName.endsWith(".webp") ? fileName : "receipt.webp"
  );
  body.append("language", language);
  body.append("isOverlayRequired", "false");
  body.append("detectOrientation", "true");
  body.append("scale", "true");
  body.append("OCREngine", engine);
  body.append("isTable", "true");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { apikey: apiKey },
    body,
  });

  if (!res.ok) {
    throw new Error(`OCR API HTTP ${res.status}`);
  }

  const data = (await res.json()) as OcrSpaceResponse;

  if (data.IsErroredOnProcessing) {
    const msg = Array.isArray(data.ErrorMessage)
      ? data.ErrorMessage.join(", ")
      : data.ErrorMessage ?? "OCR processing failed";
    throw new Error(msg);
  }

  if (data.OCRExitCode !== 1) {
    throw new Error("OCR could not read the image");
  }

  const rawText =
    data.ParsedResults?.map((r) => r.ParsedText ?? "").join("\n").trim() ??
    "";

  if (!rawText) {
    throw new Error("OCR returned empty text");
  }

  const parsed = parseReceiptFields(rawText);

  return {
    rawText,
    ...parsed,
    provider: "ocr.space",
  };
}
