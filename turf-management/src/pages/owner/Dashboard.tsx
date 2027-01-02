import { CalendarClock, Goal, IndianRupee, LandPlot } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { DonutChart } from "@/components/admin/dashboard/Charts";
import { GroundBars, PeakHours, RevenueArea } from "@/components/owner/OwnerCharts";
import BarCard from "@/components/admin/dashboard/BarCard";
import ListCard from "@/components/admin/dashboard/ListCard";
import StatCard from "@/components/admin/dashboard/StatCard";
import { periods, rangeOf } from "@/features/admin/period";
import { iso, slotsOf, useHeaderSlot, useOwner } from "@/features/owner/data";
import { rupees, sum, useTransactions } from "@/features/owner/money";

export default function OwnerDashboard() {
  const [{ bookings, grounds, locations, rules }] = useOwner();
  const transactions = useTransactions();
  const [period, setPeriod] = useState("today");
  const slot = useHeaderSlot();
  const [start, end] = rangeOf(period, "", "");
  const inRange = (date: string) => date >= start && date <= end;
  const live = bookings.filter((b) => b.status === "Confirmed");
  const today = iso();
  const now = new Date().toTimeString().slice(0, 5);
  const openToday = rules.days.includes(String(new Date().getDay()));
  const activeGrounds = grounds.filter((g) => g.status === "Active");
  const free = !openToday ? 0 : sum(activeGrounds, (g) =>
    slotsOf(rules).filter((t) => t > now && !bookings.some((b) => b.groundId === g.id && b.date === today && b.time === t && b.status !== "Cancelled")).length);
  const chart = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { month: d.toLocaleDateString("en-IN", { weekday: "short" }), value: live.filter((b) => b.date === iso(d)).length };
  });

  const revenue = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return { name: d.toLocaleDateString("en-IN", { weekday: "short" }), value: sum(transactions.filter((t) => t.type === "Income" && t.date === iso(d)), (t) => Number(t.amount)) };
  });
  const inPeriod = live.filter((b) => inRange(b.date));
  const byGround = grounds.map((g) => ({ name: g.name, value: sum(inPeriod.filter((b) => b.groundId === g.id), (b) => b.amount) }));
  const bySport = [...new Set(grounds.map((g) => g.sport))].map((sport) => ({
    name: sport, value: inPeriod.filter((b) => grounds.find((g) => g.id === b.groundId)?.sport === sport).length,
  }));
  const hours = slotsOf(rules).map((t) => ({ name: t, value: live.filter((b) => b.time === t).length }));

  return (
    <div className="space-y-3 p-4">
      {slot && createPortal(
        <>
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period" className="h-9 rounded-lg border border-border bg-card px-2 text-xs">
            {(["today", "week", "month"] as const).map((key) => <option key={key} value={key}>{periods[key]}</option>)}
          </select>
        </>, slot)}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="orange" label="Today's bookings" value={live.filter((b) => b.date === today).length} note={`${locations.length} locations, ${grounds.length} grounds`} icon={Goal} />
        <StatCard tone="blue" label="Revenue" value={rupees(sum(transactions.filter((t) => t.type === "Income" && inRange(t.date)), (t) => Number(t.amount)))} note={periods[period as "today"]} icon={IndianRupee} />
        <StatCard tone="green" label="Upcoming" value={live.filter((b) => b.date > today || (b.date === today && b.time > now)).length} note="Confirmed bookings" icon={CalendarClock} />
        <StatCard tone="purple" label="Available slots" value={free} note="Rest of today" icon={LandPlot} />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <RevenueArea data={revenue} />
        <BarCard title="Bookings, next 7 days" data={chart} dataKey="value" name="Bookings" />
        <DonutChart title={`Bookings by sport, ${periods[period as "today"].toLowerCase()}`} data={bySport} />
        <GroundBars data={byGround} />
      </div>
      <PeakHours data={hours} />
      <div className="grid gap-3 lg:grid-cols-2">
        <ListCard title="Recent bookings" rows={bookings.filter((b) => b.status !== "Blocked").map((b) => ({ title: b.customer, detail: `${b.date} ${b.time}`, value: rupees(b.amount) }))} />
        <ListCard title="Recent transactions" rows={transactions.map((t) => ({ title: t.category, detail: `${t.date}, ${t.type}`, value: rupees(Number(t.amount)) }))} />
      </div>
    </div>
  );
}