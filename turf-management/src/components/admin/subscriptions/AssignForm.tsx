import { useState, type FormEvent } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { addMonths, today, type Plan, type Subscription } from "@/features/admin/subscriptions";

const field = "mt-1 min-h-11 w-full rounded-lg border border-border bg-card px-3";

interface Props {
  businesses: string[];
  plans: Plan[];
  current?: Subscription; // set when renewing or editing
  edit?: boolean;
  onSave: (data: Omit<Subscription, "id">) => void;
}

export default function AssignForm({ businesses, plans, current, edit, onSave }: Props) {
  const choices = plans.filter((p) => p.active);
  const [business, setBusiness] = useState(current?.business ?? businesses[0]);
  const [planName, setPlanName] = useState(
    choices.find((p) => p.name === current?.plan)?.name ?? choices[0]?.name ?? "",
  );
  const [start, setStart] = useState(
    edit && current ? current.start : current && current.expiry > today() ? current.expiry : today(),
  );

  const plan = choices.find((p) => p.name === planName);
  const expiry = plan && start ? addMonths(start, plan.months) : "";

  function submit(e: FormEvent) {
    e.preventDefault();
    if (business && plan && expiry) onSave({ business, plan: plan.name, start, expiry });
  }

  if (!business) return <p className="text-sm">Every owner already has a subscription. Use Renew instead.</p>;
  if (!plan) return <p className="text-sm">Add an active plan in the Plans tab first.</p>;

  return (
    <form onSubmit={submit} className="space-y-3 text-sm font-medium">
      <label className="block">Owner
        <select value={business} onChange={(e) => setBusiness(e.target.value)} disabled={!!current} className={field}>
          {businesses.map((b) => <option key={b}>{b}</option>)}
        </select>
      </label>
      <label className="block">Plan
        <select value={planName} onChange={(e) => setPlanName(e.target.value)} className={field}>
          {choices.map((p) => <option key={p.id} value={p.name}>{p.name}, ₹{p.price}</option>)}
        </select>
      </label>
      <div>Start date: {start}
        <DayPicker mode="single" required selected={new Date(`${start}T00:00`)} defaultMonth={new Date(`${start}T00:00`)}
          onSelect={(d: Date) => setStart(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)} />
      </div>
      <p>Expiry date: {expiry || "choose a start date"}</p>
      <button type="submit" className="min-h-11 w-full rounded-lg bg-primary text-primary-foreground">
        {edit ? "Save changes" : current ? "Renew subscription" : "Assign plan"}
      </button>
    </form>
  );
}