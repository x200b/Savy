"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  PiggyBank,
  Bell,
  ArrowLeftRight,
  Tags,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard?view=month", path: "/dashboard", label: "ダッシュボード", icon: LayoutDashboard },
  { href: "/transactions", path: "/transactions", label: "取引", icon: ArrowLeftRight },
  { href: "/receipts", path: "/receipts", label: "レシート", icon: Receipt },
  { href: "/budgets", path: "/budgets", label: "予算", icon: PiggyBank },
  { href: "/categories", path: "/categories", label: "カテゴリ", icon: Tags },
  { href: "/notifications", path: "/notifications", label: "通知", icon: Bell },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <p className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Savy
          </p>
          <p className="text-xs text-slate-500">家計簿</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ href, path, label, icon: Icon }) => {
          const active =
            pathname === path || pathname.startsWith(`${path}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
