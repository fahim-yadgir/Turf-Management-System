import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { iso } from "@/features/owner/data";

interface Props { dates: string[]; selected: string; onSelect: (date: string) => void }

export default function BookingCalendar({ dates, selected, onSelect }: Props) {
  const toDate = (d: string) => new Date(`${d}T00:00`);
  return (
    <section className="flex flex-col items-center rounded-xl border border-border bg-card p-2">
      <DayPicker mode="single" selected={selected ? toDate(selected) : undefined}
        onSelect={(d: Date | undefined) => onSelect(d ? iso(d) : "")}
        modifiers={{ booked: dates.map(toDate) }}
        modifiersClassNames={{ booked: "underline decoration-2 underline-offset-4 decoration-primary font-bold" }} />
      <p className="text-xs text-muted-foreground">Underlined days have bookings. Tap a day to list them.</p>
    </section>
  );
}