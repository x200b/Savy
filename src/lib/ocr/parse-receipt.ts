/**
 * OCR 全文からレシートらしい項目をヒューリスティックに抽出
 */
export function parseReceiptFields(rawText: string): {
  storeName: string | null;
  purchasedAt: string | null;
  totalAmount: number | null;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return {
    storeName: extractStoreName(lines, rawText),
    purchasedAt: extractPurchaseDate(rawText),
    totalAmount: extractTotalAmount(rawText),
  };
}

function extractStoreName(lines: string[], rawText: string): string | null {
  const labeled = rawText.match(/(?:店舗|店名|屋号)[:：\s]*(.+)/i);
  if (labeled?.[1]) {
    return labeled[1].trim().slice(0, 80);
  }

  for (const line of lines.slice(0, 8)) {
    if (isSkippableLine(line)) continue;
    if (line.length >= 2 && line.length <= 60) {
      return line;
    }
  }
  return null;
}

function isSkippableLine(line: string): boolean {
  if (/^\d+$/.test(line)) return true;
  if (/電話|TEL|FAX|〒|登録番号|領収/i.test(line)) return true;
  if (/^\d{4}[\/年.-]\d{1,2}/.test(line)) return true;
  if (/合計|小計|税|お預り|お釣り/i.test(line)) return true;
  return false;
}

function extractPurchaseDate(text: string): string | null {
  const patterns = [
    /(\d{4})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})日?/,
    /(\d{2})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})日?/,
    /(\d{4})(\d{2})(\d{2})/,
  ];

  for (const pattern of patterns) {
    const m = text.match(pattern);
    if (!m) continue;
    let year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (year < 100) year += 2000;
    if (month < 1 || month > 12 || day < 1 || day > 31) continue;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  return null;
}

function extractTotalAmount(text: string): number | null {
  const priorityPatterns = [
    /(?:合計|総計|お買上げ|ご請求|請求額|金額)\s*[¥￥]?\s*([\d,]+)/gi,
    /[¥￥]\s*([\d,]+)\s*$/gm,
  ];

  let best: number | null = null;

  for (const pattern of priorityPatterns) {
    let match: RegExpExecArray | null;
    const re = new RegExp(pattern.source, pattern.flags);
    while ((match = re.exec(text)) !== null) {
      const amount = parseYenAmount(match[1]);
      if (amount !== null && (best === null || amount >= best)) {
        best = amount;
      }
    }
  }

  return best;
}

function parseYenAmount(raw: string): number | null {
  const n = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(n) || n <= 0 || n > 10_000_000) return null;
  return Math.round(n);
}
