import { useSearchParams } from "react-router";
import { periods } from "@/features/admin/period";

const small = "h-8 rounded-lg border border-border bg-card px-2 text-xs";

export default function PeriodFilter() {
  const [params, setParams] = useSearchParams();
  const period = params.get("period") ?? "month";

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <select value={period} onChange={(e) => update("period", e.target.value)} aria-label="Period" className={small}>
        {Object.entries(periods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      {period === "custom" && (["from", "to"] as const).map((key) => (
        <input key={key} type="date" aria-label={`${key} date`} value={params.get(key) ?? ""}
          onChange={(e) => update(key, e.target.value)} className={small} />
      ))}
    </div>
  );
}