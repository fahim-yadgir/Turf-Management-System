import { IndianRupee, UserCheck, Users, UserX } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import BarCard from "@/components/admin/dashboard/BarCard";
import ListCard from "@/components/admin/dashboard/ListCard";
import StatCard from "@/components/admin/dashboard/StatCard";
import { useAdminList } from "@/features/admin/adminSlice";
import { monthly } from "@/features/admin/dashboardData";
import { rupees } from "@/features/admin/payments";
import { statusOf, today } from "@/features/admin/subscriptions";

export default function AdminDashboard() {
  const [owners] = useAdminList("owners");
  const [subs] = useAdminList("subs");
  const [payments] = useAdminList("payments");
  const [period, setPeriod] = useState("all");

  const inPeriod = payments.filter((p) => period === "all" || p.date.startsWith(today().slice(0, 7)));
  const revenue = inPeriod.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const recentOwners = owners.slice(0, 3).map((o) => ({ title: o.business, detail: o.name, value: o.active ? "Active" : "Inactive" }));
  const recentPayments = [...inPeriod].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 3)
    .map((p) => ({ title: p.owner, detail: `${p.date}, ${p.status}`, value: rupees(p.amount) }));
  const expiries = subs.filter((s) => statusOf(s.expiry) === "Expiring")
    .map((s) => ({ title: s.business, detail: `${s.plan} plan`, value: s.expiry }));

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-semibold">Dashboard</h1>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Payment period" className="min-h-11 rounded-lg border border-border bg-card px-3 text-sm">
          <option value="all">All time</option>
          <option value="month">This month</option>
        </select>
        <Link to="/admin/owners" className="flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm text-primary-foreground">Manage owners</Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total turf owners" value={owners.length} icon={Users} />
        <StatCard label="Active owners" value={owners.filter((o) => o.active).length} icon={UserCheck} />
        <StatCard label="Expired subscriptions" value={subs.filter((x) => statusOf(x.expiry) === "Expired").length} icon={UserX} />
        <StatCard label="Collected revenue" value={rupees(revenue)} icon={IndianRupee} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarCard title="Revenue history, sample (₹)" data={monthly} dataKey="revenue" name="Revenue" />
        <BarCard title="Owner registrations" data={monthly} dataKey="owners" name="Owners" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ListCard title="Recent owners" rows={recentOwners} />
        <ListCard title="Recent payments" rows={recentPayments} />
        <ListCard title="Expiring soon" rows={expiries} />
      </div>
    </div>
  );
}