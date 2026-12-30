import { useState } from "react";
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
    rows: subs.map((s) => ({ month: s.start.slice(0, 7), label: s.plan, value: 1, cells: [s.business, s.plan, s.start, s.expiry] })),
  },
  "Owner Growth": {
    headers: ["Month", "New owners"],
    total: "New owners",
    rows: monthly.map((m) => ({ month: monthKey[m.month], label: m.month, value: m.owners, cells: [m.month, m.owners] })),
  },
  Payments: {
    headers: ["Receipt", "Owner", "Date", "Method", "Status", "Amount (₹)"],
    total: "Total amount, paid and pending (₹)",
    rows: payments.map((p) => ({ month: p.date.slice(0, 7), label: p.method, value: p.amount, cells: [p.id, p.owner, p.date, p.method, p.status, p.amount] })),
  },
});

const field = "min-h-11 w-full rounded-lg border border-border bg-card px-3 text-sm";
const button = "min-h-11 rounded-lg border border-border px-4 text-sm";
const printCss = "@media print { aside, header, .no-print { display: none !important } div:has(> main) { padding-left: 0 } body { background: #fff } }";

export default function AdminReports() {
  const [tab, setTab] = useState<Tab>("Revenue");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [payments] = useAdminList("payments");
  const [subs] = useAdminList("subs");
  const report = getReports(payments, subs)[tab];
  const rows = report.rows.filter((r) => (!from || r.month >= from) && (!to || r.month <= to));
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  const grouped = new Map<string, number>();
  rows.forEach((r) => grouped.set(r.label, (grouped.get(r.label) ?? 0) + r.value));
  const chart = [...grouped].map(([month, value]) => ({ month, value }));

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <style>{printCss}</style>
      <h1 className="text-xl font-semibold">{tab} report</h1>

      <div className="no-print flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}
            className={cn(button, "shrink-0", tab === t && "border-primary bg-primary text-primary-foreground")}>
            {t}
          </button>
        ))}
      </div>

      <div className="no-print grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="text-sm">From month<input type="month" value={from} onChange={(e) => setFrom(e.target.value)} className={field} /></label>
        <label className="text-sm">To month<input type="month" value={to} onChange={(e) => setTo(e.target.value)} className={field} /></label>
        <button type="button" className={cn(button, "self-end")} disabled={!rows.length}
          onClick={() => exportCsv(`${tab}-report.csv`, [report.headers, ...rows.map((r) => r.cells)])}>
          Export Excel (CSV)
        </button>
        <button type="button" className={cn(button, "self-end")} disabled={!rows.length} onClick={() => window.print()}>
          Export PDF
        </button>
      </div>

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
        <p className="rounded-xl border border-border bg-card p-6 text-center text-sm">No data in this range. Change the months.</p>
      ) : (
        <>
          <BarCard title={`${tab} chart`} data={chart} dataKey="value" name={report.total} />
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted">
                <tr>{report.headers.map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={String(r.cells[0])}>{r.cells.map((c, i) => <td key={i} className="whitespace-nowrap p-3">{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}