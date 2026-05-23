"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Recharts の ResponsiveContainer は親のレイアウト確定前に
 * width/height が -1 になり警告が出る。マウント後かつサイズ > 0 のときだけ描画する。
 */
export function ChartBox({
  children,
  className = "h-64",
}: {
  children: (size: { width: number; height: number }) => React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setSize({ width: Math.floor(width), height: Math.floor(height) });
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("min-h-64 min-w-0 w-full", className)}
    >
      {size ? children(size) : (
        <div className="flex h-full min-h-64 items-center justify-center text-sm text-slate-400">
          読み込み中…
        </div>
      )}
    </div>
  );
}
