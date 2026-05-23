"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ja } from "date-fns/locale";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function parseDateValue(value: string | undefined): Date {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return parseISO(value);
  }
  return new Date();
}

export function toDateInputValue(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatDateJapanese(date: Date): string {
  return format(date, "yyyy年M月d日（EEE）", { locale: ja });
}

export function DatePicker({
  name,
  label = "日付",
  defaultValue,
  resetKey,
  required,
  className,
}: {
  name: string;
  label?: string;
  defaultValue?: string;
  resetKey?: number | string;
  required?: boolean;
  className?: string;
}) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(() =>
    parseDateValue(defaultValue ?? toDateInputValue(new Date()))
  );
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(selected));

  useEffect(() => {
    const next = parseDateValue(
      defaultValue ?? toDateInputValue(new Date())
    );
    setSelected(next);
    setViewMonth(startOfMonth(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const monthStart = startOfMonth(viewMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  function selectDay(day: Date) {
    setSelected(day);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={cn("relative block space-y-1.5", className)}>
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <input
        type="hidden"
        name={name}
        value={toDateInputValue(selected)}
        required={required}
      />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={listboxId}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 transition-colors",
          "hover:border-emerald-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20",
          "dark:border-slate-700 dark:bg-slate-900 dark:text-white",
          open && "border-emerald-500 ring-2 ring-emerald-500/20"
        )}
      >
        <span>{formatDateJapanese(selected)}</span>
        <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      </button>

      {open && (
        <div
          id={listboxId}
          role="dialog"
          aria-label={`${label}を選択`}
          className="absolute left-0 top-full z-50 mt-2 w-[min(100%,20rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-950"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="前の月"
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {format(viewMonth, "yyyy年M月", { locale: ja })}
            </span>
            <button
              type="button"
              aria-label="次の月"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-xs font-medium text-slate-500">
            {WEEKDAYS.map((d, i) => (
              <div
                key={d}
                className={cn(
                  "py-1",
                  i === 0 && "text-red-500",
                  i === 6 && "text-blue-500"
                )}
              >
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-0.5">
            {days.map((day) => {
              const inMonth = isSameMonth(day, viewMonth);
              const selectedDay = isSameDay(day, selected);
              const today = isToday(day);
              const dayOfWeek = day.getDay();

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => selectDay(day)}
                  className={cn(
                    "aspect-square rounded-lg text-sm transition-colors",
                    !inMonth && "text-slate-300 dark:text-slate-600",
                    inMonth && "text-slate-800 dark:text-slate-200",
                    inMonth &&
                      dayOfWeek === 0 &&
                      !selectedDay &&
                      "text-red-600 dark:text-red-400",
                    inMonth &&
                      dayOfWeek === 6 &&
                      !selectedDay &&
                      "text-blue-600 dark:text-blue-400",
                    today &&
                      !selectedDay &&
                      "font-semibold ring-1 ring-emerald-400 ring-inset",
                    selectedDay &&
                      "bg-emerald-600 font-semibold text-white hover:bg-emerald-700",
                    !selectedDay &&
                      inMonth &&
                      "hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  )}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
            <button
              type="button"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
              onClick={() => {
                const today = new Date();
                setSelected(today);
                setViewMonth(startOfMonth(today));
                setOpen(false);
              }}
            >
              今日
            </button>
            <button
              type="button"
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              onClick={() => setOpen(false)}
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
