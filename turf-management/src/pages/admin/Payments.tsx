import { useState } from "react";
import { toast } from "sonner";
import { useAdminList } from "@/features/admin/adminSlice";
import Modal from "@/components/common/Modal";
import { downloadReceipt, receiptRows, rupees, type Payment } from "@/features/admin/payments";

const field = "min-h-11 w-full rounded-lg border border-border bg-card px-3 text-sm";
const button = "min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-muted";
const primary = "min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground";
const empty = { search: "", owner: "", method: "", status: "", from: "", to: "" };

export default function AdminPayments() {
  const [payments, setPayments] = useAdminList("payments");
  const [filter, setFilter] = useState(empty);
  const [selected, setSelected] = useState<Payment | null>(null);

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setFilter((f) => ({ ...f, [key]: e.target.value }));

  const shown = payments.filter(
    (p) =>
      `${p.id} ${p.owner}`.toLowerCase().includes(filter.search.trim().toLowerCase()) &&
      (!filter.owner || p.owner === filter.owner) &&
      (!filter.method || p.method === filter.method) &&
      (!filter.status || p.status === filter.status) &&
      (!filter.from || p.date >= filter.from) &&
      (!filter.to || p.date <= filter.to),
  );

  const total = (status: Payment["status"]) =>
    shown.filter((p) => p.status === status).reduce((sum, p) => sum + p.amount, 0);

  function verify(payment: Payment) {
    setPayments((list) => list.map((p) => (p.id === payment.id ? { ...p, status: "Paid" } : p)));
    setSelected({ ...payment, status: "Paid" });
    toast.success("Payment verified");
  }

  const selects = [
    ["owner", "All owners", [...new Set(payments.map((p) => p.owner))]],
    ["method", "All methods", ["UPI", "Cash", "Bank transfer"]],
    ["status", "All statuses", ["Paid", "Pending"]],
  ] as const;

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <h1 className="text-xl font-semibold">Payments</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-semibold text-success">{rupees(total("Paid"))}</p>
          <p className="text-sm text-muted-foreground">Total collected</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-semibold text-warning">{rupees(total("Pending"))}</p>
          <p className="text-sm text-muted-foreground">Pending payments</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <input value={filter.search} onChange={set("search")} placeholder="Search receipt or owner" aria-label="Search payments" className={field} />
        {selects.map(([key, label, options]) => (
          <select key={key} value={filter[key]} onChange={set(key)} aria-label={label} className={field}>
            <option value="">{label}</option>
            {options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        <label className="text-sm">From date<input type="date" value={filter.from} onChange={set("from")} className={field} /></label>
        <label className="text-sm">To date<input type="date" value={filter.to} onChange={set("to")} className={field} /></label>
        <button type="button" className={button} onClick={() => setFilter(empty)}>Clear filters</button>
      </div>

      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {shown.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-medium">{p.owner}</p>
              <p className="text-sm text-muted-foreground">{p.id}, {p.date}, {p.method}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-semibold">{rupees(p.amount)}</p>
                <p className={p.status === "Paid" ? "text-sm text-success" : "text-sm text-warning"}>{p.status}</p>
              </div>
              <button type="button" className={button} onClick={() => setSelected(p)}>View</button>
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">No payments match these filters.</li>}
      </ul>

      {selected && (
        <Modal title="Receipt preview" onClose={() => setSelected(null)} drawer>
          <dl className="mb-4 divide-y divide-border text-sm">
            {receiptRows(selected).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {selected.status === "Pending" ? (
            <button type="button" className={`${primary} w-full`} onClick={() => verify(selected)}>Verify payment</button>
          ) : (
            <button type="button" className={`${primary} w-full`} onClick={() => downloadReceipt(selected)}>Download receipt</button>
          )}
        </Modal>
      )}
    </div>
  );
}