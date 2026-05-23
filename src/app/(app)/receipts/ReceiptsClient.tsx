"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import {
  ReceiptUploadZone,
  type UploadedReceipt,
} from "@/components/receipts/ReceiptUploadZone";
import { formatYen, formatDate } from "@/lib/utils";
import { FileImage } from "lucide-react";

type Receipt = {
  id: string;
  fileName: string;
  filePath: string;
  storeName: string | null;
  purchasedAt: string | null;
  totalAmount: number | null;
  status: string;
  ocrRawText: string | null;
  createdAt: string;
  transaction: { id: string; amount: number; category: { name: string } } | null;
};

type Category = { id: string; name: string };

const statusLabel: Record<
  string,
  { label: string; variant: "warning" | "success" | "danger" | "default" }
> = {
  PENDING: { label: "未処理", variant: "warning" },
  PROCESSED: { label: "登録済", variant: "success" },
  DELETED: { label: "削除済", variant: "default" },
  FAILED: { label: "失敗", variant: "danger" },
};

export function ReceiptsClient({
  initialReceipts,
  categories,
}: {
  initialReceipts: Receipt[];
  categories: Category[];
}) {
  const router = useRouter();
  const [receipts, setReceipts] = useState(initialReceipts);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    setReceipts(initialReceipts);
  }, [initialReceipts]);

  function handleUploaded(receipt: UploadedReceipt) {
    setReceipts((prev) => {
      if (prev.some((r) => r.id === receipt.id)) return prev;
      return [
        {
          ...receipt,
          transaction: null,
        },
        ...prev,
      ];
    });
  }

  async function handleCancel(receiptId: string) {
    if (
      !confirm(
        "このレシートを削除しますか？取引には登録されません。"
      )
    ) {
      return;
    }
    const res = await fetch(`/api/receipts/${receiptId}`, { method: "DELETE" });
    if (res.ok) {
      setReceipts((prev) => prev.filter((r) => r.id !== receiptId));
      router.refresh();
    } else {
      alert("削除に失敗しました");
    }
  }

  async function handleProcess(
    receiptId: string,
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setProcessingId(receiptId);
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/receipts/${receiptId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storeName: fd.get("storeName"),
        purchasedAt: fd.get("purchasedAt"),
        totalAmount: fd.get("totalAmount"),
        categoryId: fd.get("categoryId"),
        description: fd.get("description"),
      }),
    });
    setProcessingId(null);
    if (res.ok) {
      setProcessingId(null);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          レシート取り込み
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          画像を WebP に圧縮し、OCR.space で読み取ります（APIキーは .env に設定）
        </p>
      </header>

      <Card>
        <CardTitle>レシートをアップロード</CardTitle>
        <ReceiptUploadZone onUploaded={handleUploaded} />
      </Card>

      <div className="space-y-4">
        {receipts.length === 0 ? (
          <Card>
            <p className="text-center text-sm text-slate-500 py-8">
              レシートがありません
            </p>
          </Card>
        ) : (
          receipts.map((r) => {
            const st = statusLabel[r.status] ?? statusLabel.PENDING;
            return (
              <Card key={r.id}>
                <div className="flex flex-col gap-4 lg:flex-row">
                  <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 lg:h-40 lg:w-40 dark:bg-slate-800">
                    {r.filePath.match(/\.(jpg|jpeg|png|webp|gif)$/i) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.filePath}
                        alt={r.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <FileImage className="h-12 w-12 text-slate-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{r.fileName}</p>
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(r.createdAt)}
                      {r.storeName && ` · ${r.storeName}`}
                    </p>
                    {r.ocrRawText && (
                      <pre className="mt-2 max-h-24 overflow-auto rounded bg-slate-50 p-2 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-400 whitespace-pre-wrap">
                        {r.ocrRawText}
                      </pre>
                    )}
                    {r.status === "PROCESSED" && r.transaction && (
                      <p className="mt-2 text-sm text-emerald-600">
                        登録済: {formatYen(r.transaction.amount)}（
                        {r.transaction.category.name}）
                      </p>
                    )}
                    {r.status === "DELETED" && (
                      <p className="mt-2 text-sm text-slate-500">
                        紐づく取引は削除されました。レシート画像は残しています。
                      </p>
                    )}
                    {r.status === "PENDING" && (
                      <form
                        onSubmit={(e) => handleProcess(r.id, e)}
                        className="mt-4 grid gap-3 sm:grid-cols-2"
                      >
                        <Input
                          name="storeName"
                          label="店舗名"
                          defaultValue={r.storeName ?? ""}
                        />
                        <Input
                          name="totalAmount"
                          label="合計金額（円）"
                          type="number"
                          min={1}
                          required
                          defaultValue={r.totalAmount ?? ""}
                        />
                        <Input
                          name="purchasedAt"
                          label="購入日"
                          type="date"
                          defaultValue={
                            r.purchasedAt
                              ? r.purchasedAt.slice(0, 10)
                              : new Date().toISOString().slice(0, 10)
                          }
                        />
                        <Select name="categoryId" label="カテゴリ" required>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </Select>
                        <Input
                          name="description"
                          label="メモ"
                          className="sm:col-span-2"
                        />
                        <div className="flex flex-wrap gap-2 sm:col-span-2">
                          <Button
                            type="submit"
                            disabled={processingId === r.id}
                          >
                            {processingId === r.id
                              ? "登録中..."
                              : "取引として登録"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            disabled={processingId === r.id}
                            onClick={() => handleCancel(r.id)}
                          >
                            キャンセル
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
