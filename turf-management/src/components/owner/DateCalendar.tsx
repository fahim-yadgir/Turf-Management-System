import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { iso } from "@/features/owner/data";
import { cn } from "@/utils/cn";

interface Props {
  value: string; // yyyy-mm-dd
  onChange: (date: string) => void;
  isOpen: (date: string) => boolean;
  booked: (date: string) => number; // booked slots on that day
}

const arrow = "grid size-10 place-items-center rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30";

export default function DateCalendar({ value, onChange, isOpen, booked }: Props) {
  const [month, setMonth] = useState(() => {
    const d = new Date(`${value || iso()}T00:00`);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = (month.getDay() + 6) % 7; // week starts on Monday
  const total = new Date(year, index + 1, 0).getDate();
  const today = iso();
  const move = (step: number) => setMonth(new Date(year, index + step, 1));

  return (
    <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-border shadow-md">
      <div className="bg-gradient-to-br from-primary to-primary/75 p-3 text-primary-foreground">
        <div className="flex items-center justify-between">
          <button type="button" className={arrow} disabled={iso(month) <= today} onClick={() => move(-1)} aria-label="Previous month">
            <ChevronLeft className="size-5" />
          </button>
          <p className="text-base font-semibold" aria-live="polite">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
          <button type="button" className={arrow} onClick={() => move(1)} aria-label="Next month">
            <ChevronRight className="size-5" />
          </button>
        </div>
        <p className="mt-1 text-center text-xs opacity-90">
          {new Date(`${value || today}T00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      <div className="grid grid-cols-7 gap-1 p-2 text-center">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="py-1 text-xs font-semibold text-muted-foreground">{d}</span>
        ))}
        {[...Array(blanks)].map((_, i) => <span key={`blank-${i}`} />)}
        {[...Array(total)].map((_, i) => {
          const date = iso(new Date(year, index, i + 1));
          const selected = date === value;
          const open = isOpen(date);
          const count = booked(date);
          return (
            <button key={date} type="button" disabled={!open} aria-pressed={selected} onClick={() => onChange(date)}
              aria-label={`${date}${count ? `, ${count} booked` : ""}`}
              className={cn(
                "relative mx-auto grid size-10 place-items-center rounded-full text-sm transition-colors",
                selected ? "bg-primary font-semibold text-primary-foreground shadow-md"
                : !open ? "text-muted-foreground opacity-35"
                : "hover:bg-muted",
                date === today && !selected && "font-semibold text-primary ring-2 ring-primary",
              )}>
              {i + 1}
              {count > 0 && open && <span className={cn("absolute bottom-1 size-1.5 rounded-full", selected ? "bg-white" : "bg-warning")} />}
            </button>
          );
        })}
      </div>

      <div className="flex justify-center gap-4 border-t border-border py-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-warning" /> Has bookings</span>
        <span className="flex items-center gap-1"><span className="size-2 rounded-full ring-2 ring-primary" /> Today</span>
      </div>
    </div>
  );
}