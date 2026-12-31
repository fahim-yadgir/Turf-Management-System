import { useState } from "react";

interface Row {
  title: string;
  detail: string;
  value: string;
}

const PER_PAGE = 7;
const button = "h-9 rounded-lg border border-border px-3 text-xs hover:bg-muted disabled:opacity-40";

export default function ListCard({ title, rows }: { title: string; rows: Row[] }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages); // the filter can shrink the list
  const start = (current - 1) * PER_PAGE;

  return (
    <section className="flex flex-col rounded-xl border border-border bg-card p-4">
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">Nothing to show yet.</p>
      ) : (
        <table className="mt-2 w-full table-fixed text-left text-xs">
          <thead className="bg-muted">
            <tr>{["Name", "Details", "Value"].map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.slice(start, start + PER_PAGE).map((row, i) => (
              <tr key={start + i}>
                <td className="break-words p-2 font-medium">{row.title}</td>
                <td className="break-words p-2 text-muted-foreground">{row.detail}</td>
                <td className="break-words p-2">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {pages > 1 && (
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs text-muted-foreground">
          <span>{start + 1} to {Math.min(start + PER_PAGE, rows.length)} of {rows.length}</span>
          <div className="flex gap-2">
            <button type="button" className={button} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
            <button type="button" className={button} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </div>
      )}
    </section>
  );
}