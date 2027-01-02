import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import BookingCalendar from "@/components/owner/BookingCalendar";
import BookingWizard from "@/components/owner/BookingWizard";
import { button, primary } from "@/components/owner/SimpleForm";
import { openWhatsApp } from "@/features/owner/whatsapp";
import { printReceipt } from "@/features/owner/receipt";
import { iso, priceOf, slotsOf, useHeaderSlot, useOwner, type Booking } from "@/features/owner/data";

const tabs = ["All", "Upcoming", "Completed", "Cancelled"];
const compact = "h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-xs";

export default function OwnerBookings() {
  const [{ business, bookings, grounds, rules }, save] = useOwner();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState("All");
  const [date, setDate] = useState("");
  const [calendar, setCalendar] = useState(false);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<Booking | null>(null);
  const [form, setForm] = useState<{ old?: Booking; block?: boolean } | null>(null);
  const slot = useHeaderSlot();
  const adding = form ?? (params.get("new") ? {} : null);

  const groundName = (id: string) => grounds.find((g) => g.id === id)?.name ?? "";
  const step = Number(rules.minutes) || 60;
  const startOf = (b: Booking) => new Date(`${b.date}T${b.time}`).getTime();
  const statusOf = (b: Booking) => (b.status === "Confirmed" ? (startOf(b) + step * 60_000 <= now ? "Completed" : "Upcoming") : b.status);

  function timeLeft(b: Booking) {
    if (b.status !== "Confirmed") return "-";
    const text = (ms: number) => {
      const m = Math.ceil(ms / 60_000);
      if (m >= 1440) return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
      return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`;
    };
    const start = startOf(b);
    const end = start + step * 60_000;
    if (now < start) return `Starts in ${text(start - now)}`;
    return now < end ? `${text(end - now)} remaining` : "Finished";
  }

  const addMinutes = (time: string, minutes: number) => {
    const total = Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) + minutes;
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  };
  const isFree = (b: Booking, time: string) =>
    slotsOf(rules).includes(time) &&
    new Date(`${b.date}T${time}`).getTime() + step * 60_000 > now &&
    !bookings.some((x) => x.id !== b.id && x.groundId === b.groundId && x.date === b.date && x.time === time && x.status !== "Cancelled");
  const priceAt = (b: Booking, time: string) => {
    const ground = grounds.find((g) => g.id === b.groundId);
    return ground ? priceOf(ground, b.date, time, rules) : 0;
  };

  function moveLater(b: Booking) {
    const time = addMinutes(b.time, 60);
    if (!isFree(b, time)) return void toast.error(`${time} is not available`);
    save({ bookings: bookings.map((x) => (x.id === b.id ? { ...x, time, amount: priceAt(b, time) } : x)) });
    setView(null);
    toast.success(`Moved to ${time}`);
  }

  function addHour(b: Booking) {
    // continue from the last slot this customer already holds
    let last = b.time;
    const held = (time: string) => bookings.some((x) => x.mobile === b.mobile && x.groundId === b.groundId && x.date === b.date && x.time === time && x.status === "Confirmed");
    while (held(addMinutes(last, step))) last = addMinutes(last, step);
    const times = Array.from({ length: Math.ceil(60 / step) }, (_, i) => addMinutes(last, step * (i + 1)));
    if (!times.every((t) => isFree(b, t))) return void toast.error("The next hour is not available");
    const extra = times.map((time, i): Booking => ({ ...b, id: `BK-${Date.now().toString().slice(-6)}-${i + 1}`, time, amount: priceAt(b, time), paid: 0 }));
    save({ bookings: [...extra, ...bookings] });
    setView(null);
    toast.success(`1 hour added from ${times[0]}`);
  }
  const shown = bookings.filter((b) =>
    (tab === "All" || statusOf(b) === tab) && (!date || b.date === date) &&
    `${b.id} ${b.customer} ${b.mobile}`.toLowerCase().includes(search.trim().toLowerCase()));

  function closeForm() { setForm(null); setParams({}, { replace: true }); }

  function cancel(b: Booking) {
    save({ bookings: bookings.map((x) => (x.id === b.id ? { ...x, status: "Cancelled" } : x)) });
    setView(null);
    toast.success(b.status === "Blocked" ? "Slot unblocked" : "Booking cancelled");
  }

  function receipt(b: Booking) {
    const opened = printReceipt(`Receipt ${b.id}`, [
      ["Ground", groundName(b.groundId)], ["Date", b.date], ["Time", b.time], ["Customer", b.customer], ["Mobile", b.mobile],
      ["Total", `₹${b.amount}`], ["Paid", `₹${b.paid}`], ["Pending", `₹${Math.max(0, b.amount - b.paid)}`],
    ]);
    if (opened) toast.info("Choose Save as PDF in the print window");
    else toast.error("Allow pop-ups to open the receipt");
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

      <button type="button" className={button} onClick={() => setCalendar(!calendar)}>{calendar ? "Hide calendar" : "Calendar view"}</button>
      {calendar && <BookingCalendar selected={date} onSelect={setDate} dates={bookings.filter((x) => x.status !== "Cancelled").map((x) => x.date)} />}

      <DataTable rows={shown} rowKey={(b) => b.id}
        columns={[
          { label: "Booking", value: (b) => b.id },
          { label: "Customer", value: (b) => b.customer },
          { label: "Ground", value: (b) => groundName(b.groundId) },
          { label: "Date", value: (b) => `${b.date} ${b.time}` },
          { label: "Time left", value: startOf, render: (b) => <span className={startOf(b) <= now && statusOf(b) === "Upcoming" ? "font-medium text-warning" : undefined}>{timeLeft(b)}</span> },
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
            Total ₹{view.amount}, paid ₹{view.paid}, pending ₹{view.amount - view.paid}<br />{statusOf(view)}, {timeLeft(view)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {view.status === "Confirmed" && statusOf(view) === "Upcoming" && (
              <>
                <button type="button" className={button} onClick={() => addHour(view)}>Add 1 hour</button>
                <button type="button" className={button} onClick={() => moveLater(view)}>Move 1 hour later</button>
              </>
            )}
            {view.status === "Confirmed" && <button type="button" className={button} onClick={() => { setForm({ old: view }); setView(null); }}>Reschedule</button>}
            {view.status !== "Cancelled" && <button type="button" className={button} onClick={() => cancel(view)}>{view.status === "Blocked" ? "Unblock" : "Cancel booking"}</button>}
            {view.status !== "Blocked" && <button type="button" className={primary} onClick={() => receipt(view)}>PDF receipt</button>}
            {view.status === "Confirmed" && (
              <button type="button" className={button} onClick={() => openWhatsApp({
                mobile: view.mobile, customer: view.customer, turf: business.name, ground: groundName(view.groundId),
                date: view.date, times: view.time, amount: view.amount, paid: view.paid, id: view.id,
              })}>Send WhatsApp</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}