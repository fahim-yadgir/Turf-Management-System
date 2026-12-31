import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import DataTable from "@/components/common/DataTable";
import { periods, rangeOf } from "@/features/admin/period";
import BarCard from "@/components/admin/dashboard/BarCard";
import { monthly } from "@/features/admin/dashboardData";
import type { Payment } from "@/features/admin/payments";
import type { Subscription } from "@/features/admin/subscriptions";
import { useAdminList } from "@/features/admin/adminSlice";
import { cn } from "@/utils/cn";
import { exportCsv } from "@/utils/exportCsv";

const tabs = ["Revenue", "Subscription", "Owner Growth", "Payments"] as const;
type Tab = (typeof tabs)[number];

// label groups the chart, value is what gets added up
interface Row { month: string; label: string; value: number; cells: (string | number)[] }

const monthKey: Record<string, string> = { Jul: "2026-07", Aug: "2026-08", Sep: "2026-09", Oct: "2026-10", Nov: "2026-11", Dec: "2026-12" };

const getReports = (payments: Payment[], subs: Subscription[]): Record<Tab, { headers: string[]; total: string; rows: Row[] }> => ({
  Revenue: {
    headers: ["Month", "Revenue (₹)"],
    total: "Total revenue (₹)",
    rows: monthly.map((m) => ({ month: monthKey[m.month], label: m.month, value: m.revenue, cells: [m.month, m.revenue] })),
  },
  Subscription: {
    headers: ["Business", "Plan", "Start", "Expiry"],
    total: "Subscriptions",
    rows: subs.map((s) => ({ month: s.start, label: s.plan, value: 1, cells: [s.business, s.plan, s.start, s.expiry] })),
  },
  "Owner Growth": {
    headers: ["Month", "New owners"],
    total: "New owners",
    rows: monthly.map((m) => ({ month: monthKey[m.month], label: m.month, value: m.owners, cells: [m.month, m.owners] })),
  },
  Payments: {
    headers: ["Receipt", "Owner", "Date", "Method", "Status", "Amount (₹)"],
    total: "Total amount, paid and pending (₹)",
    rows: payments.map((p) => ({ month: p.date, label: p.method, value: p.amount, cells: [p.id, p.owner, p.date, p.method, p.status, p.amount] })),
  },
});

const compact = "h-9 min-w-0 rounded-lg border border-border bg-card px-1.5 text-xs disabled:opacity-40 sm:px-4";
const button = "min-h-11 rounded-lg border border-border px-4 text-sm";
const printCss = "@media print { aside, header, nav, .no-print { display: none !important } div:has(> main) { padding-left: 0 } body { background: #fff } }";

export default function AdminReports() {
  const [tab, setTab] = useState<Tab>("Revenue");
  const [period, setPeriod] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("header-slot")), []);

  const [payments] = useAdminList("payments");
  const [subs] = useAdminList("subs");
  const report = getReports(payments, subs)[tab];
  const [start, end] = rangeOf(period, from, to);
  // "month" holds a full date, or only YYYY-MM for monthly totals
  const rows = report.rows.filter((r) => r.month >= start.slice(0, r.month.length) && r.month <= end.slice(0, r.month.length));
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  const grouped = new Map<string, number>();
  rows.forEach((r) => grouped.set(r.label, (grouped.get(r.label) ?? 0) + r.value));
  const chart = [...grouped].map(([month, value]) => ({ month, value }));

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <style>{printCss}</style>
      {slot && createPortal(
        <>
          <h1 className="truncate text-base font-semibold sm:text-lg">Reports</h1>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period" className={compact}>
            {Object.entries(periods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <button type="button" className={compact} disabled={!rows.length} aria-label="Export Excel (CSV)"
            onClick={() => exportCsv(`${tab}-report.csv`, [report.headers, ...rows.map((r) => r.cells)])}>
            Excel<span className="hidden sm:inline"> (CSV)</span>
          </button>
          <button type="button" className={compact} disabled={!rows.length} onClick={() => window.print()}>PDF</button>
        </>,
        slot,
      )}

      <div className="no-print flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}
            className={cn(button, "shrink-0", tab === t && "border-primary bg-primary text-primary-foreground")}>
            {t}
          </button>
        ))}
      </div>

      {period === "custom" && (
        <div className="no-print flex gap-2">
          <input type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} className={compact} />
          <input type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} className={compact} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-semibold">{total.toLocaleString("en-IN")}</p>
          <p className="text-sm text-muted-foreground">{report.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-semibold">{rows.length}</p>
          <p className="text-sm text-muted-foreground">Records</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-border bg-card p-6 text-center text-sm">No data in this range. Change the period.</p>
      ) : (
        <>
          <BarCard title={`${tab} chart`} data={chart} dataKey="value" name={report.total} />
          <DataTable
            key={tab}
            rows={rows}
            rowKey={(r) => String(r.cells[0])}
            columns={report.headers.map((label, i) => ({ label, value: (r: Row) => r.cells[i] }))}
          />
        </>
      )}
    </div>
  );
}
