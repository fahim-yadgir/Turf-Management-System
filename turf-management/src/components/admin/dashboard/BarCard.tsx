import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Props {
  title: string;
  data: object[];
  dataKey: string;
  name: string;
}

export default function BarCard({ title, data, dataKey, name }: Props) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-4 font-semibold">{title}</h2>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <XAxis dataKey="month" tickLine={false} axisLine={false} />
          <YAxis width={48} tickLine={false} axisLine={false} allowDecimals={false}
            tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))} />
          <Tooltip cursor={{ fill: "var(--muted)" }} />
          <Bar dataKey={dataKey} name={name} fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}