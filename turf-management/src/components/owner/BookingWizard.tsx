import { useState } from "react";
import { toast } from "sonner";
import { openWhatsApp } from "@/features/owner/whatsapp";
import { input, primary } from "@/components/owner/SimpleForm";
import { iso, priceOf, slotsOf, useOwner, type Booking } from "@/features/owner/data";


// old = booking being rescheduled; block = block a slot for maintenance
export default function BookingWizard({ old, block, onDone }: { old?: Booking; block?: boolean; onDone: () => void }) {
  const [{ business, locations, grounds, bookings, rules }, save] = useOwner();
  const [locationId, setLocation] = useState(grounds.find((g) => g.id === old?.groundId)?.locationId ?? "");
  const [groundId, setGround] = useState(old?.groundId ?? "");
  const [date, setDate] = useState(old?.date ?? iso());
  const [times, setTimes] = useState<string[]>([]);
  const [customer, setCustomer] = useState(old?.customer ?? "");
  const [mobile, setMobile] = useState(old?.mobile ?? "");
  const [paid, setPaid] = useState(String(old?.paid ?? ""));

  const ground = grounds.find((g) => g.id === groundId);
  const chosen = [...times].sort();
  const amount = ground ? chosen.reduce((total, t) => total + priceOf(ground, date, t, rules), 0) : 0;
  // rescheduling moves one booking, so it takes one slot
  const toggle = (t: string) => setTimes((list) => (list.includes(t) ? list.filter((x) => x !== t) : old ? [t] : [...list, t]));
  const advance = Math.ceil((amount * Number(rules.advance || 0)) / 100);
  const open = date >= iso() && rules.days.includes(String(new Date(`${date}T00:00`).getDay()));
  const now = new Date().toTimeString().slice(0, 5);
  const taken = (t: string) => bookings.find((b) => b.id !== old?.id && b.groundId === groundId && b.date === date && b.time === t && b.status !== "Cancelled");

  function finish() {
    if (!ground) return void toast.error("Select a location and ground");
    if (!open) return void toast.error("The turf is closed on this date");
    if (!times.length) return void toast.error("Select a time slot");
    if (!block && (customer.trim().length < 2 || !/^[6-9]\d{9}$/.test(mobile))) return void toast.error("Enter the customer name and a 10-digit mobile number");
    if (!block && !(Number(paid) >= 0 && Number(paid) <= amount)) return void toast.error(`Amount paid must be between 0 and ${amount}`);
    if (chosen.some(taken)) return void toast.error("A slot was just taken. Choose again.");
    let left = Number(paid); // share the payment across the slots, earliest first
    const created: Booking[] = chosen.map((time, i) => {
      const price = block || !ground ? 0 : priceOf(ground, date, time, rules);
      const share = Math.min(left, price);
      left -= share;
      return {
        id: old?.id ?? `BK-${Date.now().toString().slice(-6)}${i ? `-${i + 1}` : ""}`, groundId, date, time,
        customer: block ? "Blocked" : customer.trim(), mobile: block ? "" : mobile,
        amount: price, paid: share, status: block ? "Blocked" : "Confirmed",
      };
    });
    save({ bookings: old ? bookings.map((b) => (b.id === old.id ? created[0] : b)) : [...created, ...bookings] });
    if (!block && ground) {
      const opened = openWhatsApp({
        mobile, customer: customer.trim(), turf: business.name, ground: ground.name, date,
        times: chosen.join(", "), amount, paid: Number(paid), id: created.map((b) => b.id).join(", "),
      });
      if (!opened) toast.error("Allow pop-ups, or send it from View in Bookings");
    }
    toast.success(block ? "Slot blocked" : old ? "Booking rescheduled" : "Booking confirmed");
    onDone();
  }

  const activeGrounds = grounds.filter((g) => g.locationId === locationId && g.status === "Active");

  return (
    <div className="space-y-3 text-sm">
      <div className="grid grid-cols-2 gap-2">
        <label className="block">Location
          <select value={locationId} className={input} onChange={(e) => { setLocation(e.target.value); setGround(""); setTimes([]); }}>
            <option value="">Select</option>
            {locations.filter((l) => l.status === "Active").map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        <label className="block">Ground
          <select value={groundId} className={input} disabled={!locationId} onChange={(e) => { setGround(e.target.value); setTimes([]); }}>
            <option value="">Select</option>
            {activeGrounds.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.sport})</option>)}
          </select>
        </label>
      </div>

      <label className="block">Date
        <input type="date" min={iso()} value={date} onChange={(e) => { setDate(e.target.value); setTimes([]); }} className={input} />
      </label>

      <p>Time slots: {times.length} selected</p>
      {!ground && <p className="text-muted-foreground">Select a ground to see its slots.</p>}
      {ground && !open && <p className="text-destructive">Closed or past date. Choose another.</p>}
      {ground && open && (
        <div className="grid grid-cols-4 gap-1">
          {slotsOf(rules).map((t) => {
            const b = taken(t);
            const past = date === iso() && t <= now;
            return (
              <button key={t} type="button" disabled={!!b || past} onClick={() => toggle(t)} aria-pressed={times.includes(t)}
                className={`min-h-11 rounded-lg border text-xs ${times.includes(t) ? "border-primary bg-primary text-white" : b ? "border-border bg-muted text-destructive" : past ? "opacity-40" : "border-success text-success"}`}>
                {t}<br />{b ? (b.status === "Blocked" ? "Blocked" : "Booked") : `₹${priceOf(ground, date, t, rules)}`}
              </button>
            );
          })}
        </div>
      )}

      {!block && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">Mobile
              <input list="customers" inputMode="numeric" value={mobile} className={input}
                onChange={(e) => { setMobile(e.target.value); const found = bookings.find((b) => b.mobile === e.target.value); if (found) setCustomer(found.customer); }} />
            </label>
            <label className="block">Customer name<input value={customer} onChange={(e) => setCustomer(e.target.value)} className={input} /></label>
          </div>
          <datalist id="customers">{[...new Map(bookings.filter((b) => b.mobile).map((b) => [b.mobile, b.customer]))].map(([m, n]) => <option key={m} value={m}>{n}</option>)}</datalist>
          <label className="block">Amount paid now (suggested ₹{advance})
            <input type="number" min={0} max={amount} value={paid} onChange={(e) => setPaid(e.target.value)} className={input} />
          </label>
          <p className="font-medium">Total ₹{amount}. Pending ₹{amount - Number(paid)}.</p>
        </>
      )}

      <button type="button" className={`${primary} w-full`} onClick={finish}>
        {block ? "Block slot" : old ? "Reschedule booking" : "Confirm booking"}
      </button>
    </div>
  );
}