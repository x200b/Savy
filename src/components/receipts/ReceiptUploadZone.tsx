"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

export type UploadedReceipt = {
  id: string;
  fileName: string;
  filePath: string;
  storeName: string | null;
  purchasedAt: string | null;
  totalAmount: number | null;
  status: string;
  ocrRawText: string | null;
  createdAt: string;
};

export function ReceiptUploadZone({
  onUploaded,
}: {
  onUploaded?: (receipt: UploadedReceipt) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      if (!isImageFile(file)) {
        alert("画像ファイル（JPEG / PNG / WebP など）を選択してください");
        return;
      }

      setUploading(true);
      setPendingFile(null);
      const fd = new FormData();
      fd.append("file", file);

      try {
        const res = await fetch("/api/receipts", { method: "POST", body: fd });
        if (res.ok) {
          const receipt = (await res.json()) as UploadedReceipt & {
            createdAt?: string;
            purchasedAt?: string | null;
          };
          onUploaded?.({
            ...receipt,
            purchasedAt: receipt.purchasedAt ?? null,
            createdAt:
              typeof receipt.createdAt === "string"
                ? receipt.createdAt
                : new Date().toISOString(),
          });
          router.refresh();
        } else {
          alert("アップロードに失敗しました");
        }
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [router, onUploaded]
  );

  function selectFile(file: File) {
    if (!isImageFile(file)) {
      alert("画像ファイル（JPEG / PNG / WebP など）を選択してください");
      return;
    }
    setPendingFile(file);
  }

  function handleDragEnter(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.types.includes("Files")) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragging(false);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);

    if (uploading) return;

    const file = e.dataTransfer.files[0];
    if (file) selectFile(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) selectFile(file);
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onClick={() => !uploading && inputRef.current?.click()}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={cn(
          "flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 transition-colors",
          isDragging
            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
            : "border-slate-300 hover:border-emerald-400 dark:border-slate-700",
          uploading && "pointer-events-none opacity-60"
        )}
        aria-label="レシート画像をドロップまたはクリックして選択"
      >
        <Upload
          className={cn(
            "mb-2 h-8 w-8",
            isDragging ? "text-emerald-600" : "text-slate-400"
          )}
        />
        <p className="text-center text-sm font-medium text-slate-700 dark:text-slate-300">
          {isDragging
            ? "ここにドロップして選択"
            : "ドラッグ＆ドロップ"}
        </p>
        <p className="mt-1 text-center text-xs text-slate-500">
          またはクリックして画像を選択（JPEG / PNG 等 → WebP に圧縮して保存）
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          disabled={uploading}
          onChange={handleInputChange}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {pendingFile && !uploading && (
        <div className="flex flex-col justify-center gap-2 sm:min-w-[12rem]">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-900 dark:text-white">
              選択中:
            </span>{" "}
            <span className="break-all">{pendingFile.name}</span>
          </p>
          <Button type="button" onClick={() => void uploadFile(pendingFile)}>
            アップロード
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setPendingFile(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
          >
            取消
          </Button>
        </div>
      )}

      {uploading && (
        <div className="flex items-center justify-center sm:min-w-[8rem]">
          <p className="text-sm font-medium text-emerald-600">
            アップロード中…
          </p>
        </div>
      )}
    </div>
  );
}
