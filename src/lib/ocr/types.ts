export type ReceiptOcrResult = {
  rawText: string;
  storeName: string | null;
  purchasedAt: string | null;
  totalAmount: number | null;
  provider: "ocr.space" | "demo";
};
