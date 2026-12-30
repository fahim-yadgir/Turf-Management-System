import { IndianRupee, UserCheck, Users, UserX } from "lucide-react";
import { useSearchParams } from "react-router";
import { rangeOf } from "@/features/admin/period";
import { DonutChart, MethodChart, RevenueChart } from "@/components/admin/dashboard/Charts";
import ListCard from "@/components/admin/dashboard/ListCard";
import StatCard from "@/components/admin/dashboard/StatCard";
import { useAdminList } from "@/features/admin/adminSlice";
import { rupees } from "@/features/admin/payments";
import { statusOf, today } from "@/features/admin/subscriptions";

export default function AdminDashboard() {
  const [owners] = useAdminList("owners");
  const [subs] = useAdminList("subs");
  const [payments] = useAdminList("payments");
  const [params] = useSearchParams();

  const [start, end] = rangeOf(params.get("period") ?? "month", params.get("from") ?? "", params.get("to") ?? "");
  const inPeriod = payments.filter((p) => p.date >= start && p.date <= end);
  const revenue = inPeriod.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const recentOwners = owners.map((o) => ({ title: o.business, detail: o.name, value: o.active ? "Active" : "Inactive" }));
  const recentPayments = [...inPeriod].sort((x, y) => y.date.localeCompare(x.date))
    .map((p) => ({ title: p.owner, detail: `${p.date}, ${p.status}`, value: rupees(p.amount) }));
  const expiries = subs.filter((s) => statusOf(s.expiry) === "Expiring")
    .map((s) => ({ title: s.business, detail: `${s.plan} plan`, value: s.expiry }));

  const count = (status: string) => subs.filter((x) => statusOf(x.expiry) === status).length;
  const statusData = ["Active", "Expiring", "Expired"].map((name) => ({ name, value: count(name) }));
  const methodData = ["UPI", "Cash", "Bank transfer"].map((name) => ({
    name,
    value: inPeriod.filter((p) => p.status === "Paid" && p.method === name).reduce((sum, p) => sum + p.amount, 0),
  }));
  const activeOwners = owners.filter((o) => o.active).length;

  return (
    <div className="space-y-3 p-3 lg:p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="orange" label="Collected revenue" value={rupees(revenue)} note={`${inPeriod.length} payments in period`} icon={IndianRupee} />
        <StatCard tone="blue" label="Total turf owners" value={owners.length} note="All registered owners" icon={Users} />
        <StatCard tone="green" label="Active owners" value={activeOwners} note={`${owners.length - activeOwners} inactive`} icon={UserCheck} />
        <StatCard tone="purple" label="Expired subscriptions" value={count("Expired")} note={`${count("Expiring")} expiring soon`} icon={UserX} />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <RevenueChart />
        <DonutChart title="Subscription status" data={statusData} />
        <MethodChart data={methodData} />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <ListCard title="Recent owners" rows={recentOwners} />
        <ListCard title="Recent payments" rows={recentPayments} />
        <ListCard title="Expiring soon" rows={expiries} />
      </div>
    </div>
  );
}