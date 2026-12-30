import { today } from "@/features/admin/subscriptions";

export const periods = { today: "Today", week: "This week", month: "This month", quarter: "Last 3 months", year: "This year", all: "All time", custom: "Custom" };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function rangeOf(period: string, from: string, to: string): [string, string] {
  if (period === "custom") return [from, to || "9999-12-31"];
  if (period === "all") return ["", "9999-12-31"];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === "week") start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); // Monday
  if (period === "month") start.setDate(1);
  if (period === "quarter") start.setMonth(start.getMonth() - 2, 1);
  if (period === "year") start.setMonth(0, 1);
  return [iso(start), today()];
}