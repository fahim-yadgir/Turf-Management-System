import { useOwner, type Booking, type Row } from "@/features/owner/data";

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const pending = (b: Booking) => (b.status === "Confirmed" ? Math.max(0, b.amount - b.paid) : 0);
export const sum = <T,>(list: T[], pick: (item: T) => number) => list.reduce((total, x) => total + pick(x), 0);

// Booking payments are dated by booking date until the backend records payment dates.
export function useTransactions(): Row[] {
  const [{ bookings, entries }] = useOwner();
  const paid = bookings.filter((b) => b.paid > 0).map((b) => ({
    id: b.id, type: "Income", category: "Booking", date: b.date, amount: String(b.paid), method: "-", note: b.customer,
  }));
  return [...paid, ...entries].sort((a, b) => b.date.localeCompare(a.date));
}

// People added by hand plus everyone who has booked, matched by mobile number.
export function useCustomers(): Row[] {
  const [{ bookings, customers }] = useOwner();
  const map = new Map<string, Row>();
  bookings.filter((b) => b.mobile).forEach((b) => map.set(b.mobile, { id: b.mobile, name: b.customer, mobile: b.mobile }));
  customers.forEach((c) => map.set(c.mobile, c));
  return [...map.values()];
}