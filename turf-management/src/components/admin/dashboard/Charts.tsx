import type { ReactElement, ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { monthly } from "@/features/admin/dashboardData";

const colors = ["#3b82f6", "#10b981", "#f97316", "#8b5cf6"];
export type Slice = { name: string; value: number };

function Card({ title, children }: { title: string; children: ReactElement }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <ResponsiveContainer width="100%" height={220}>{children}</ResponsiveContainer>
    </section>
  );
}

const axes: ReactNode = [
  <XAxis key="x" dataKey="month" tickLine={false} axisLine={false} />,
  <YAxis key="y" width={44} tickLine={false} axisLine={false} tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))} />,
  <Tooltip key="t" />,
];

export function RevenueChart() {
  return (
    <Card title="Revenue trend (sample)">
      <AreaChart data={monthly}>
        {axes}
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke={colors[0]} fill={colors[0]} fillOpacity={0.15} strokeWidth={2} />
      </AreaChart>
    </Card>
  );
}

export function OwnerChart() {
  return (
    <Card title="Owner registrations (sample)">
      <LineChart data={monthly}>
        {axes}
        <Line type="monotone" dataKey="owners" name="Owners" stroke={colors[1]} strokeWidth={3} />
      </LineChart>
    </Card>
  );
}

export function DonutChart({ title, data }: { title: string; data: Slice[] }) {
  return (
    <Card title={title}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={75} paddingAngle={3}>
          {data.map((d, i) => <Cell key={d.name} fill={colors[i % colors.length]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </Card>
  );
}

export function MethodChart({ data }: { data: Slice[] }) {
  return (
    <Card title="Collection by payment method (₹)">
      <BarChart data={data} layout="vertical">
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" width={100} tickLine={false} axisLine={false} />
        <Tooltip />
        <Bar dataKey="value" name="Collected" radius={[0, 6, 6, 0]}>
          {data.map((d, i) => <Cell key={d.name} fill={colors[i % colors.length]} />)}
        </Bar>
      </BarChart>
    </Card>
  );
}