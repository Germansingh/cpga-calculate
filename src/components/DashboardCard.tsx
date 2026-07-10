import { ReactNode } from 'react';

interface DashboardCardProps {
  label: string;
  value: string;
  icon: ReactNode;
}

export default function DashboardCard({ label, value, icon }: DashboardCardProps) {
  return (
    <div className="glass-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-200">{icon}</span>
        <div className="text-right">
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}
