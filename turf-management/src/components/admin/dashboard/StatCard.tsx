import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";

const tones = {
  orange: "bg-orange-50 text-orange-600",
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  purple: "bg-violet-50 text-violet-600",
};

interface Props {
  label: string;
  value: string | number;
  note: string;
  icon: LucideIcon;
  tone: keyof typeof tones;
}

export default function StatCard({ label, value, note, icon: Icon, tone }: Props) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}