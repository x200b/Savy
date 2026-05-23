import { Card } from "@/components/ui/Card";

export function StatCard({
  label,
  value,
  icon,
  sub,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  sub?: string;
}) {
  return (
    <Card className="!p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase text-slate-500">{label}</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {value}
          </p>
          {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
        </div>
        {icon}
      </div>
    </Card>
  );
}
