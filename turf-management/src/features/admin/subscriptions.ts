import { z } from "zod";

export const planSchema = z.object({
  name: z.string().trim().min(2, "Enter the plan name"),
  months: z.coerce.number().int().min(1, "At least 1 month"),
  price: z.coerce.number().min(1, "Enter the price"),
  features: z.string().trim().min(2, "Enter at least one feature"),
  active: z.boolean(),
});

export type Plan = z.infer<typeof planSchema> & { id: string };
export interface Subscription { id: string; business: string; plan: string; start: string; expiry: string }

// Sample data. Replace with API calls later.
export const samplePlans: Plan[] = [
  { id: "m", name: "Monthly", months: 1, price: 2500, features: "1 location, bookings", active: true },
  { id: "q", name: "Quarterly", months: 3, price: 6500, features: "3 locations, reports", active: true },
  { id: "y", name: "Yearly", months: 12, price: 12000, features: "Unlimited locations", active: true },
];

export const sampleSubscriptions: Subscription[] = [
  { id: "1", business: "Green Arena", plan: "Yearly", start: "2026-12-28", expiry: "2027-12-28" },
  { id: "2", business: "Kick Off Turf", plan: "Quarterly", start: "2026-10-09", expiry: "2027-01-09" },
  { id: "3", business: "PlayBox Sports", plan: "Monthly", start: "2026-11-15", expiry: "2026-12-15" },
];

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const today = () => iso(new Date());

export function addMonths(date: string, months: number) {
  const [y, m, day] = date.split("-").map(Number);
  const result = new Date(y, m - 1 + months, day);
  if (result.getDate() !== day) result.setDate(0); // e.g. 31 Jan + 1 month
  return iso(result);
}

export function statusOf(expiry: string) {
  const days = (Date.parse(expiry) - Date.parse(today())) / 86_400_000;
  if (days < 0) return "Expired";
  return days <= 30 ? "Expiring" : "Active";
}