import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
}

export default function StatCard({ label, value, icon: Icon }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <span className="grid size-10 place-items-center rounded-full bg-muted text-primary">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-3 text-2xl font-semibold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}