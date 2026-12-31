import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { useAdminList } from "@/features/admin/adminSlice";
import { periods, rangeOf } from "@/features/admin/period";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import { downloadReceipt, receiptRows, rupees, type Payment } from "@/features/admin/payments";

const compact = "h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-1 text-[11px] sm:px-3 sm:text-sm";
const button = "min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-muted";
const primary = "min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground";
const empty = { search: "", method: "", status: "", period: "all", from: "", to: "" };

export default function AdminPayments() {
  const [payments, setPayments] = useAdminList("payments");
  const [filter, setFilter] = useState(empty);
  const [selected, setSelected] = useState<Payment | null>(null);

  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("header-slot")), []);

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setFilter((f) => ({ ...f, [key]: e.target.value }));

  const [start, end] = rangeOf(filter.period, filter.from, filter.to);

  const shown = payments.filter(
    (p) =>
      `${p.id} ${p.owner}`.toLowerCase().includes(filter.search.trim().toLowerCase()) &&
      (!filter.method || p.method === filter.method) &&
      (!filter.status || p.status === filter.status) &&
      p.date >= start &&
      p.date <= end,
  );

  const total = (status: Payment["status"]) =>
    shown.filter((p) => p.status === status).reduce((sum, p) => sum + p.amount, 0);

  function verify(payment: Payment) {
    setPayments((list) => list.map((p) => (p.id === payment.id ? { ...p, status: "Paid" } : p)));
    setSelected({ ...payment, status: "Paid" });
    toast.success("Payment verified");
  }

  const selects = [
    ["method", "All methods", ["UPI", "Cash", "Bank transfer"]],
    ["status", "All statuses", ["Paid", "Pending"]],
  ] as const;

  return (
    <div className="space-y-4 p-4 lg:p-6">
      {slot && createPortal(<h1 className="text-lg font-semibold">Payments</h1>, slot)}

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

      <div className="flex gap-1 sm:gap-2">
        <input value={filter.search} onChange={set("search")} placeholder="Search" aria-label="Search receipt or owner" className={compact} />
        {selects.map(([key, label, options]) => (
          <select key={key} value={filter[key]} onChange={set(key)} aria-label={label} className={compact}>
            <option value="">{key === "method" ? "Method" : "Status"}</option>
            {options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        <select value={filter.period} onChange={set("period")} aria-label="Period" className={compact}>
          {Object.entries(periods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button type="button" aria-label="Clear filters" onClick={() => setFilter(empty)} className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card">
          <X className="size-4" />
        </button>
      </div>
      {filter.period === "custom" && (
        <div className="flex gap-2">
          <input type="date" value={filter.from} onChange={set("from")} aria-label="From date" className={compact} />
          <input type="date" value={filter.to} onChange={set("to")} aria-label="To date" className={compact} />
        </div>
      )}

      <DataTable
        rows={shown}
        rowKey={(p) => p.id}
        columns={[
          { label: "Receipt", value: (p) => p.id },
          { label: "Owner", value: (p) => p.owner },
          { label: "Date", value: (p) => p.date },
          { label: "Method", value: (p) => p.method },
          { label: "Amount", value: (p) => p.amount, render: (p) => rupees(p.amount) },
          { label: "Status", value: (p) => p.status, render: (p) => <span className={p.status === "Paid" ? "text-success" : "text-warning"}>{p.status}</span> },
        ]}
        actions={(p) => <button type="button" className={button} onClick={() => setSelected(p)}>View</button>}
      />

      {selected && (
        <Modal title="Receipt preview" onClose={() => setSelected(null)}>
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