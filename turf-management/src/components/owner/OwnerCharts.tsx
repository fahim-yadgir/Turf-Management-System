import type { ReactElement } from "react";
import { Area, AreaChart, Bar, BarChart, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const colors = ["#3b82f6", "#10b981", "#f97316", "#8b5cf6"];
type Point = { name: string; value: number };

function Card({ title, children }: { title: string; children: ReactElement }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <ResponsiveContainer width="100%" height={220}>{children}</ResponsiveContainer>
    </section>
  );
}

export function RevenueArea({ data, title = "Revenue, last 7 days (₹)", name = "Revenue" }: { data: Point[]; title?: string; name?: string }) {
  return (
    <Card title={title}>
      <AreaChart data={data}>
        <XAxis dataKey="name" tickLine={false} axisLine={false} />
        <YAxis width={44} tickLine={false} axisLine={false} />
        <Tooltip />
        <Area type="monotone" dataKey="value" name={name} stroke={colors[0]} fill={colors[0]} fillOpacity={0.15} strokeWidth={2} />
      </AreaChart>
    </Card>
  );
}

export function GroundBars({ data }: { data: Point[] }) {
  return (
    <Card title="Booking value by ground (₹)">
      <BarChart data={data} layout="vertical">
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" width={80} tickLine={false} axisLine={false} />
        <Tooltip />
        <Bar dataKey="value" name="Value" radius={[0, 6, 6, 0]}>
          {data.map((d, i) => <Cell key={d.name} fill={colors[i % colors.length]} />)}
        </Bar>
      </BarChart>
    </Card>
  );
}

export function PeakHours({ data }: { data: Point[] }) {
  return (
    <Card title="Busiest hours">
      <LineChart data={data}>
        <XAxis dataKey="name" tickLine={false} axisLine={false} />
        <YAxis width={28} allowDecimals={false} tickLine={false} axisLine={false} />
        <Tooltip />
        <Line type="monotone" dataKey="value" name="Bookings" stroke={colors[2]} strokeWidth={3} />
      </LineChart>
    </Card>
  );
}