import { useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import BookingWizard from "@/components/owner/BookingWizard";
import { button, primary } from "@/components/owner/SimpleForm";
import { iso, useHeaderSlot, useOwner, type Booking } from "@/features/owner/data";

const tabs = ["All", "Upcoming", "Completed", "Cancelled"];
const compact = "h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-xs";

export default function OwnerBookings() {
  const [{ bookings, grounds }, save] = useOwner();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState("All");
  const [date, setDate] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<Booking | null>(null);
  const [form, setForm] = useState<{ old?: Booking; block?: boolean } | null>(null);
  const slot = useHeaderSlot();
  const adding = form ?? (params.get("new") ? {} : null);

  const groundName = (id: string) => grounds.find((g) => g.id === id)?.name ?? "";
  const statusOf = (b: Booking) => (b.status === "Confirmed" ? (b.date < iso() ? "Completed" : "Upcoming") : b.status);
  const shown = bookings.filter((b) =>
    (tab === "All" || statusOf(b) === tab) && (!date || b.date === date) &&
    `${b.id} ${b.customer} ${b.mobile}`.toLowerCase().includes(search.trim().toLowerCase()));

  function closeForm() { setForm(null); setParams({}, { replace: true }); }

  function cancel(b: Booking) {
    save({ bookings: bookings.map((x) => (x.id === b.id ? { ...x, status: "Cancelled" } : x)) });
    setView(null);
  }

  function receipt(b: Booking) {
    const text = `Receipt ${b.id}\n${groundName(b.groundId)}, ${b.date} ${b.time}\n${b.customer} ${b.mobile}\nTotal: ₹${b.amount}\nPaid: ₹${b.paid}\nPending: ₹${b.amount - b.paid}`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = `${b.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="space-y-4 p-4">
      {slot && createPortal(
        <>
          <h1 className="text-lg font-semibold">Bookings</h1>
          <button type="button" className="h-9 rounded-lg border border-border px-3 text-xs" onClick={() => setForm({ block: true })}>Block slot</button>
        </>, slot)}
      <div className="flex flex-wrap gap-1">
        {tabs.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={t === tab ? primary : button}>{t}</button>)}
      </div>
      <div className="flex gap-1">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Search bookings" className={compact} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Booking date" className={compact} />
        <button type="button" className="h-9 rounded-lg border border-border bg-card px-3 text-xs" onClick={() => { setDate(""); setSearch(""); }}>Clear</button>
      </div>

      <DataTable rows={shown} rowKey={(b) => b.id}
        columns={[
          { label: "Booking", value: (b) => b.id },
          { label: "Customer", value: (b) => b.customer },
          { label: "Ground", value: (b) => groundName(b.groundId) },
          { label: "Date", value: (b) => `${b.date} ${b.time}` },
          { label: "Amount", value: (b) => b.amount },
          { label: "Status", value: statusOf },
        ]}
        actions={(b) => <button type="button" className={button} onClick={() => setView(b)}>View</button>} />

      {adding && (
        <Modal title={adding.block ? "Block slot" : adding.old ? "Reschedule" : "New booking"} onClose={closeForm}>
          <BookingWizard old={adding.old} block={adding.block} onDone={closeForm} />
        </Modal>
      )}
      {view && (
        <Modal title={view.id} onClose={() => setView(null)}>
          <p className="text-sm">{view.customer} {view.mobile}<br />{groundName(view.groundId)}, {view.date} at {view.time}<br />
            Total ₹{view.amount}, paid ₹{view.paid}, pending ₹{view.amount - view.paid}<br />{statusOf(view)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {view.status === "Confirmed" && <button type="button" className={button} onClick={() => { setForm({ old: view }); setView(null); }}>Reschedule</button>}
            {view.status !== "Cancelled" && <button type="button" className={button} onClick={() => cancel(view)}>{view.status === "Blocked" ? "Unblock" : "Cancel booking"}</button>}
            {view.status !== "Blocked" && <button type="button" className={primary} onClick={() => receipt(view)}>Download receipt</button>}
          </div>
        </Modal>
      )}
    </div>
  );
}