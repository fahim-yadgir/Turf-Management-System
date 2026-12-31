import { useState } from "react";
import { toast } from "sonner";
import { button, input, primary } from "@/components/owner/SimpleForm";
import { iso, priceOf, slotsOf, useOwner, type Booking } from "@/features/owner/data";

const steps = ["Location", "Ground", "Date", "Time slot", "Customer", "Payment", "Confirm"];

// old = booking being rescheduled; block = block a slot for maintenance
export default function BookingWizard({ old, block, onDone }: { old?: Booking; block?: boolean; onDone: () => void }) {
  const [{ locations, grounds, bookings, rules }, save] = useOwner();
  const [step, setStep] = useState(old ? 2 : 0);
  const [locationId, setLocation] = useState(grounds.find((g) => g.id === old?.groundId)?.locationId ?? "");
  const [groundId, setGround] = useState(old?.groundId ?? "");
  const [date, setDate] = useState(old?.date ?? iso());
  const [time, setTime] = useState("");
  const [customer, setCustomer] = useState(old?.customer ?? "");
  const [mobile, setMobile] = useState(old?.mobile ?? "");
  const [paid, setPaid] = useState(String(old?.paid ?? ""));

  const ground = grounds.find((g) => g.id === groundId);
  const amount = ground && time ? priceOf(ground, date, time, rules) : 0;
  const advance = Math.ceil((amount * Number(rules.advance || 0)) / 100);
  const open = date >= iso() && rules.days.includes(String(new Date(`${date}T00:00`).getDay()));
  const now = new Date().toTimeString().slice(0, 5);
  const taken = (t: string) => bookings.find((b) => b.id !== old?.id && b.groundId === groundId && b.date === date && b.time === t && b.status !== "Cancelled");

  const valid = [!!locationId, !!ground, open, !!time, customer.trim().length > 1 && /^[6-9]\d{9}$/.test(mobile), Number(paid) >= 0 && Number(paid) <= amount, true][step];
  const last = block ? 3 : 6;

  function finish() {
    if (taken(time)) return void toast.error("That slot was just taken. Choose another.");
    const booking: Booking = {
      id: old?.id ?? `BK-${Date.now().toString().slice(-6)}`, groundId, date, time,
      customer: block ? "Blocked" : customer.trim(), mobile: block ? "" : mobile,
      amount: block ? 0 : amount, paid: block ? 0 : Number(paid), status: block ? "Blocked" : "Confirmed",
    };
    save({ bookings: old ? bookings.map((b) => (b.id === old.id ? booking : b)) : [booking, ...bookings] });
    toast.success(block ? "Slot blocked" : old ? "Booking rescheduled" : "Booking confirmed");
    onDone();
  }

  const choices = step === 0 ? locations.filter((l) => l.status === "Active") : grounds.filter((g) => g.locationId === locationId && g.status === "Active");

  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted-foreground">Step {step + 1}: {steps[step]}</p>

      {step < 2 && choices.map((c) => (
        <button key={c.id} type="button" className={`${(step ? groundId : locationId) === c.id ? primary : button} block w-full text-left`}
          onClick={() => { if (step) setGround(c.id); else { setLocation(c.id); setGround(""); } setTime(""); }}>
          {c.name} {step ? `(${c.sport}, ₹${c.price}/hr)` : ""}
        </button>
      ))}
      {step < 2 && !choices.length && <p>Add an active {step ? "ground" : "location"} in Settings first.</p>}

      {step === 2 && (
        <>
          <input type="date" min={iso()} value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} aria-label="Booking date" className={input} />
          {!open && <p className="text-destructive">Closed or past date. Choose another.</p>}
        </>
      )}

      {step === 3 && (
        <div className="grid grid-cols-3 gap-2">
          {slotsOf(rules).map((t) => {
            const b = taken(t);
            const past = date === iso() && t <= now;
            return (
              <button key={t} type="button" disabled={!!b || past} onClick={() => setTime(t)}
                className={`min-h-12 rounded-lg border text-xs ${time === t ? "border-primary bg-primary text-white" : b ? "border-border bg-muted text-destructive" : past ? "opacity-40" : "border-success text-success"}`}>
                {t}<br />{b ? (b.status === "Blocked" ? "Blocked" : "Booked") : ground && `₹${priceOf(ground, date, t, rules)}`}
              </button>
            );
          })}
        </div>
      )}

      {step === 4 && (
        <>
          <label className="block">Mobile (type to find a past customer)
            <input list="customers" inputMode="numeric" value={mobile} className={input}
              onChange={(e) => { setMobile(e.target.value); const found = bookings.find((b) => b.mobile === e.target.value); if (found) setCustomer(found.customer); }} />
          </label>
          <datalist id="customers">{[...new Map(bookings.filter((b) => b.mobile).map((b) => [b.mobile, b.customer]))].map(([m, n]) => <option key={m} value={m}>{n}</option>)}</datalist>
          <label className="block">Customer name<input value={customer} onChange={(e) => setCustomer(e.target.value)} className={input} /></label>
        </>
      )}

      {step === 5 && (
        <>
          <p>Total ₹{amount}. Suggested advance ₹{advance}. Pending ₹{amount - Number(paid)}.</p>
          <label className="block">Amount paid now<input type="number" min={0} max={amount} value={paid} onChange={(e) => setPaid(e.target.value)} className={input} /></label>
        </>
      )}

      {step === 6 && <p>{ground?.name}, {date} at {time}. {customer}, {mobile}. Total ₹{amount}, paid ₹{Number(paid)}, pending ₹{amount - Number(paid)}.</p>}

      <div className="flex justify-between gap-2">
        <button type="button" className={button} disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" className={primary} disabled={!valid} onClick={() => (step === last ? finish() : setStep(step + 1))}>
          {step === last ? (block ? "Block slot" : "Confirm") : "Next"}
        </button>
      </div>
    </div>
  );
}