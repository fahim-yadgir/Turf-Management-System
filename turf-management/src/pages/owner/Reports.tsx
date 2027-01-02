import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { DonutChart } from "@/components/admin/dashboard/Charts";
import { RevenueArea } from "@/components/owner/OwnerCharts";
import BarCard from "@/components/admin/dashboard/BarCard";
import DataTable from "@/components/common/DataTable";
import { button, input, primary } from "@/components/owner/SimpleForm";
import { periods, rangeOf } from "@/features/admin/period";
import { useHeaderSlot, useOwner } from "@/features/owner/data";
import { pending, sum, useCustomers, useTransactions } from "@/features/owner/money";
import { exportCsv } from "@/utils/exportCsv";

const tabs = ["Bookings", "Revenue", "Expenses", "Ground-wise", "Customers", "Payments"] as const;
const compact = "h-9 min-w-0 rounded-lg border border-border bg-card px-2 text-xs disabled:opacity-40";
const printCss = "@media print { aside, header, nav, .no-print, a[href$='new=1'], [data-sonner-toaster] { display: none !important } div:has(> main) { padding-left: 0 } }";

export default function OwnerReports() {
  const [{ bookings, grounds }] = useOwner();
  const transactions = useTransactions();
  const customers = useCustomers();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Bookings");
  const [period, setPeriod] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const slot = useHeaderSlot();

  const [start, end] = rangeOf(period, from, to);
  const inRange = (x: { date: string }) => x.date >= start && x.date <= end;
  const booked = bookings.filter((b) => b.status !== "Blocked" && inRange(b));
  const live = booked.filter((b) => b.status === "Confirmed");
  const ground = (id: string) => grounds.find((g) => g.id === id)?.name ?? "";
  const money = (type: string) => transactions.filter((t) => t.type === type && inRange(t));

  // each row: [label, group for chart, number for chart, ...extra cells]
  const reports: Record<(typeof tabs)[number], { headers: string[]; rows: (string | number)[][] }> = {
    Bookings: { headers: ["Booking", "Date", "Count", "Customer", "Status"], rows: booked.map((b) => [b.id, b.date, 1, b.customer, b.status]) },
    Revenue: { headers: ["Ref", "Date", "Amount", "Category"], rows: money("Income").map((t) => [t.id, t.date, Number(t.amount), t.category]) },
    Expenses: { headers: ["Ref", "Category", "Amount", "Date"], rows: money("Expense").map((t) => [t.id.slice(0, 8), t.category, Number(t.amount), t.date]) },
    "Ground-wise": { headers: ["Ground", "Ground name", "Booking value", "Bookings"], rows: grounds.map((g) => { const list = live.filter((b) => b.groundId === g.id); return [g.id.slice(0, 8), g.name, sum(list, (b) => b.amount), list.length]; }) },
    Customers: { headers: ["Mobile", "Name", "Booking value", "Bookings"], rows: customers.map((c) => { const list = live.filter((b) => b.mobile === c.mobile); return [c.mobile, c.name, sum(list, (b) => b.amount), list.length]; }) },
    Payments: { headers: ["Booking", "Ground", "Paid", "Pending"], rows: live.map((b) => [b.id, ground(b.groundId), b.paid, pending(b)]) },
  };
  const { headers, rows } = reports[tab];
  const groups = new Map<string, number>();
  rows.forEach((r) => groups.set(String(r[1]), (groups.get(String(r[1])) ?? 0) + Number(r[2])));
  const chart = [...groups].sort().map(([month, value]) => ({ month, value }));

  // donut: [row -> slice name, row -> amount]
  const pick = {
    Bookings: [(r) => r[4], () => 1],
    Revenue: [(r) => r[3], (r) => r[2]],
    Expenses: [(r) => r[1], (r) => r[2]],
    "Ground-wise": [(r) => r[1], (r) => r[3]],
    Customers: [(r) => r[1], (r) => r[2]],
    Payments: [(r) => r[1], (r) => r[2]],
  } satisfies Record<(typeof tabs)[number], ((r: (string | number)[]) => string | number)[]>;
  const slices = new Map<string, number>();
  rows.forEach((r) => {
    const name = String(pick[tab][0](r));
    slices.set(name, (slices.get(name) ?? 0) + Number(pick[tab][1](r)));
  });
  const ranked = [...slices].map(([name, value]) => ({ name, value })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const others = sum(ranked.slice(3), (x) => x.value);
  const donut = others ? [...ranked.slice(0, 3), { name: "Others", value: others }] : ranked;
  const donutTitle = { Bookings: "By status", Revenue: "By category", Expenses: "By category", "Ground-wise": "Bookings by ground", Customers: "Top customers", Payments: "Collected by ground" }[tab];

  // running total over dates, for the reports that have them
  const dateAt = tab === "Bookings" || tab === "Revenue" ? 1 : tab === "Expenses" ? 3 : 0;
  const daily = new Map<string, number>();
  if (dateAt) rows.forEach((r) => daily.set(String(r[dateAt]), (daily.get(String(r[dateAt])) ?? 0) + Number(r[2])));
  let running = 0;
  const trend = [...daily].sort().map(([date, value]) => ({ name: date.slice(5), value: (running += value) }));

  return (
    <div className="space-y-3 p-4">
      <style>{printCss}</style>
      {slot && createPortal(
        <>
          <h1 className="text-base font-semibold">Reports</h1>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period" className={compact}>
            {Object.entries(periods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <button type="button" className={compact} disabled={!rows.length} onClick={() => { exportCsv(`${tab}-report.csv`, [headers, ...rows]); toast.success("Report downloaded"); }}>Excel</button>
          <button type="button" className={compact} disabled={!rows.length} onClick={() => { toast.info("Choose Save as PDF in the print window"); window.print(); }}>PDF</button>
        </>, slot)}
      {period === "custom" && (
        <div className="no-print flex gap-2">
          <input type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} className={input} />
          <input type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} className={input} />
        </div>
      )}
      <div className="no-print flex flex-wrap gap-1">
        {tabs.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={t === tab ? primary : button}>{t}</button>)}
      </div>
      <section className="rounded-xl border border-border bg-card p-4">
        <p className="text-2xl font-semibold">{sum(rows, (r) => Number(r[2])).toLocaleString("en-IN")}</p>
        <p className="text-sm text-muted-foreground">Total {headers[2].toLowerCase()}, {rows.length} records</p>
      </section>
      {chart.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          <BarCard title={`${tab} chart`} data={chart} dataKey="value" name={headers[2]} />
          {donut.length > 0 && <DonutChart title={donutTitle} data={donut} />}
        </div>
      )}
      {trend.length > 1 && <RevenueArea title={`${tab}, running total`} name="Total" data={trend} />}
      <DataTable key={tab} rows={rows} rowKey={(r) => String(r[0])}
        columns={headers.map((label, i) => ({ label, value: (r: (string | number)[]) => r[i] }))} />
    </div>
  );
}