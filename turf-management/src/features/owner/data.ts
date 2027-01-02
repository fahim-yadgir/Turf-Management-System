import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export type Row = Record<string, string>;
export interface Booking { id: string; groundId: string; date: string; time: string; customer: string; mobile: string; amount: number; paid: number; status: "Confirmed" | "Cancelled" | "Blocked" }
interface State { business: Row; rules: Row; locations: Row[]; grounds: Row[]; bookings: Booking[]; customers: Row[]; entries: Row[] }

export const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Sample data, dated around today so the dashboard is never empty. Replace with API calls later.
const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return iso(d);
};

const people: [string, string][] = [
  ["Amit Sharma", "9000000011"], ["Priya Kulkarni", "9000000012"], ["Imran Khan", "9000000013"], ["Sneha Deshmukh", "9000000014"],
  ["Rohit Jadhav", "9000000015"], ["Farhan Shaikh", "9000000016"], ["Kiran More", "9000000017"], ["Anjali Pawar", "9000000018"],
];

// days from today, time, ground, person, amount, paid, cancelled
const plan: [number, string, string, number, number, number, boolean?][] = [
  [0, "07:00", "g1", 0, 1000, 1000], [0, "18:00", "g1", 1, 1400, 500], [0, "20:00", "g2", 2, 1100, 300], [0, "21:00", "g3", 3, 800, 800],
  [1, "06:00", "g1", 4, 1000, 300], [1, "19:00", "g2", 5, 1100, 1100], [2, "17:00", "g3", 6, 800, 200], [3, "20:00", "g1", 7, 1400, 400],
  [5, "18:00", "g2", 0, 1100, 0], [-1, "19:00", "g1", 2, 1400, 1400], [-2, "08:00", "g3", 1, 800, 800], [-4, "20:00", "g2", 3, 1100, 600],
  [-6, "18:00", "g1", 4, 1400, 1400], [-9, "07:00", "g1", 5, 1000, 1000], [-3, "21:00", "g1", 6, 1400, 0, true],
];

const sampleBookings: Booking[] = plan.map(([offset, time, groundId, person, amount, paid, cancelled], i) => ({
  id: `BK-${1001 + i}`, groundId, date: day(offset), time,
  customer: people[person][0], mobile: people[person][1], amount, paid,
  status: cancelled ? "Cancelled" : "Confirmed",
}));

const expense = (id: string, category: string, amount: string, offset: number, method: string, note: string): Row =>
  ({ id, type: "Expense", category, amount, date: day(offset), method, note, bookingId: "" });

const sampleEntries: Row[] = [
  expense("e1", "Electricity", "3200", -1, "UPI", "Floodlights"),
  expense("e2", "Staff salary", "8000", -5, "Bank transfer", "Ground staff"),
  expense("e3", "Maintenance", "1500", -3, "Cash", "Net repair"),
  { id: "i1", type: "Income", category: "Equipment rent", amount: "600", date: day(0), method: "Cash", note: "Balls and bibs", bookingId: "" },
];
const initialState: State = {
  business: { name: "Green Arena", owner: "Rahul Patil", mobile: "9000000001", email: "rahul@example.com", description: "" },
  rules: { open: "06:00", close: "23:00", minutes: "60", advance: "30", days: "0123456", notes: "" },
  locations: [{ id: "l1", name: "Pimpri", address: "Pimpri, Pune", contact: "9000000001", map: "", status: "Active" },
    { id: "l2", name: "Wakad", address: "Wakad, Pune", contact: "9000000002", map: "", status: "Active" }],
  grounds: [{ id: "g1", locationId: "l1", name: "Turf A", sport: "Football", size: "5-a-side", facilities: "Lights, Parking", price: "1000", weekend: "1200", peak: "1400", peakFrom: "18:00", customDate: "", customPrice: "", status: "Active" },
    { id: "g2", locationId: "l1", name: "Turf B", sport: "Cricket", size: "Box cricket", facilities: "Lights, Washroom", price: "900", weekend: "1000", peak: "1100", peakFrom: "18:00", customDate: "", customPrice: "", status: "Active" },
    { id: "g3", locationId: "l2", name: "Court 1", sport: "Badminton", size: "Doubles", facilities: "Indoor, Parking", price: "600", weekend: "700", peak: "800", peakFrom: "17:00", customDate: "", customPrice: "", status: "Active" }],
  bookings: sampleBookings,
  customers: [{ id: "9000000019", name: "Vikas Gaikwad", mobile: "9000000019" }],
  entries: sampleEntries, // income, expenses and refunds
};

const slice = createSlice({
  name: "owner",
  initialState,
  reducers: { save: (s, { payload }: PayloadAction<Partial<State>>) => ({ ...s, ...payload }) },
});
export default slice.reducer;

export function useOwner() {
  const state = useSelector((s: { owner: State }) => s.owner);
  const dispatch = useDispatch();
  return [state, (next: Partial<State>) => dispatch(slice.actions.save(next))] as const;
}

export function useHeaderSlot() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("header-slot")), []);
  return slot;
}

const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export function slotsOf(rules: Row) {
  const step = Number(rules.minutes) || 60;
  const end = mins(rules.close) || 1440; // 00:00 means midnight
  const out: string[] = [];
  for (let m = mins(rules.open); m + step <= end; m += step)
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
}

export function priceOf(ground: Row, date: string, time: string, rules: Row) {
  const weekend = [0, 6].includes(new Date(`${date}T00:00`).getDay());
  // extra special prices, written as 2027-01-26=1800, 2027-08-15=2000
  const special = (ground.customDates ?? "").split(",").map((p) => p.trim().split("=")).find(([d]) => d === date)?.[1];
  const hourly =
    Number(special) > 0 ? special!
    : ground.customDate === date && ground.customPrice ? ground.customPrice
    : ground.peakFrom && ground.peak && time >= ground.peakFrom ? ground.peak
    : weekend && ground.weekend ? ground.weekend
    : ground.price;
  return Math.round((Number(hourly) * (Number(rules.minutes) || 60)) / 60);
}