interface Row {
  title: string;
  detail: string;
  value: string;
}

export default function ListCard({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">Nothing to show yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((row) => (
            <li key={row.title} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.title}</p>
                <p className="truncate text-xs text-muted-foreground">{row.detail}</p>
              </div>
              <span className="shrink-0 text-sm font-medium">{row.value}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}