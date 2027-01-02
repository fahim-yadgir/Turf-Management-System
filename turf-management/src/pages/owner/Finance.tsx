import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import StatCard from "@/components/admin/dashboard/StatCard";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import SimpleForm, { button, primary } from "@/components/owner/SimpleForm";
import { iso, useHeaderSlot, useOwner, type Booking, type Row } from "@/features/owner/data";
import { pending, rupees, sum, useTransactions } from "@/features/owner/money";
import { IndianRupee, TrendingDown, TrendingUp, Wallet } from "lucide-react";

const tabs = ["Overview", "Income", "Expenses", "Payments", "Transactions"] as const;
type Money = { type: "Income" | "Expense" | "Payment" | "Refund"; booking?: Booking };

export default function OwnerFinance() {
  const [{ bookings, entries }, save] = useOwner();
  const all = useTransactions();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [form, setForm] = useState<Money | null>(null);
  const [receipt, setReceipt] = useState("");
  const slot = useHeaderSlot();

  const total = (type: string) => sum(all.filter((t) => t.type === type), (t) => Number(t.amount));
  const refunded = (id: string) => sum(entries.filter((e) => e.type === "Refund" && e.bookingId === id), (e) => Number(e.amount));
  const rows = tab === "Income" ? all.filter((t) => t.type === "Income") : tab === "Expenses" ? all.filter((t) => t.type === "Expense") : all;

  function saveMoney(data: Row) {
    const amount = Number(data.amount);
    const b = form?.booking;
    const max = !b ? Infinity : form.type === "Payment" ? pending(b) : b.paid - refunded(b.id);
    if (!(amount > 0 && amount <= max)) return void toast.error(b ? `Enter an amount up to ${rupees(max)}` : "Enter an amount above 0");
    if (form?.type === "Payment" && b) save({ bookings: bookings.map((x) => (x.id === b.id ? { ...x, paid: x.paid + amount } : x)) });
    else save({ entries: [...entries, { ...data, id: crypto.randomUUID(), type: form!.type, bookingId: b?.id ?? "" }] });
    setForm(null);
    toast.success("Saved");
  }

  return (
    <div className="space-y-4 p-4">
      {slot && createPortal(<h1 className="text-lg font-semibold">Finance</h1>, slot)}
      <div className="flex flex-wrap gap-1">
        {tabs.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={t === tab ? primary : button}>{t}</button>)}
      </div>

      {tab === "Overview" && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard tone="blue" label="Total income" value={rupees(total("Income"))} note="Bookings and other" icon={IndianRupee} />
          <StatCard tone="orange" label="Expenses" value={rupees(total("Expense"))} note={`Refunds ${rupees(total("Refund"))}`} icon={TrendingDown} />
          <StatCard tone="green" label="Profit" value={rupees(total("Income") - total("Expense") - total("Refund"))} note="After refunds" icon={TrendingUp} />
          <StatCard tone="purple" label="Pending" value={rupees(sum(bookings, pending))} note="From bookings" icon={Wallet} />
        </div>
      )}
      {(tab === "Income" || tab === "Expenses") && (
        <button type="button" className={primary} onClick={() => setForm({ type: tab === "Income" ? "Income" : "Expense" })}>
          Add {tab === "Income" ? "income" : "expense"}
        </button>
      )}
      {tab === "Payments" && (
        <DataTable key="payments" rows={bookings.filter((b) => b.status !== "Blocked")} rowKey={(b) => b.id}
          columns={[
            { label: "Booking", value: (b) => b.id },
            { label: "Customer", value: (b) => b.customer },
            { label: "Total", value: (b) => b.amount },
            { label: "Paid", value: (b) => b.paid },
            { label: "Refunded", value: (b) => refunded(b.id) },
            { label: "Pending", value: pending },
          ]}
          actions={(b) => (
            <>
              {pending(b) > 0 && <button type="button" className={button} onClick={() => setForm({ type: "Payment", booking: b })}>Collect</button>}
              {b.paid > refunded(b.id) && <button type="button" className={button} onClick={() => setForm({ type: "Refund", booking: b })}>Refund</button>}
            </>
          )} />
      )}
      {["Income", "Expenses", "Transactions"].includes(tab) && (
        <DataTable key={tab} rows={rows} rowKey={(t) => `${t.type}-${t.id}`}
          columns={[
            { label: "Date", value: (t) => t.date },
            { label: "Type", value: (t) => t.type },
            { label: "Category", value: (t) => t.category },
            { label: "Amount", value: (t) => Number(t.amount) },
            { label: "Method", value: (t) => t.method },
            { label: "Notes", value: (t) => t.note },
          ]}
          actions={tab === "Expenses" ? (t) => (t.receipt ? <button type="button" className={button} onClick={() => setReceipt(t.receipt)}>Receipt</button> : "-") : undefined} />
      )}

      {receipt && (
        <Modal title="Expense receipt" onClose={() => setReceipt("")}><img src={receipt} alt="Expense receipt" className="w-full rounded-lg" /></Modal>
      )}

      {form && (
        <Modal title={form.type === "Payment" ? "Collect payment" : `Add ${form.type.toLowerCase()}`} onClose={() => setForm(null)}>
          <SimpleForm values={{ date: iso(), method: "Cash", category: form.booking ? "Booking" : "" }} onSave={saveMoney}
            fields={[["category", "Category", "text", true], ["amount", "Amount", "number", true], ["date", "Date", "date", true], ["method", "Payment method", "text", true], ["note", "Notes"], ...(form.type === "Expense" ? [["receipt", "Receipt photo", "image"] as [string, string, string]] : [])]} />
        </Modal>
      )}
    </div>
  );
}