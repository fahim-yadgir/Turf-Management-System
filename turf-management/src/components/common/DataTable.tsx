import { ChevronDown, ChevronsUpDown, ChevronUp, GripVertical } from "lucide-react";
import { useState, type ReactNode } from "react";

export interface Column<T> {
  label: string;
  value: (row: T) => string | number; // used for sorting
  render?: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  actions?: (row: T) => ReactNode;
}

const PER_PAGE = 7;
const pager = "h-9 rounded-lg border border-border px-3 text-xs hover:bg-muted disabled:opacity-40";

export default function DataTable<T>({ columns, rows, rowKey, actions }: Props<T>) {
  const [order, setOrder] = useState(() => columns.map((c) => c.label));
  const [sort, setSort] = useState<{ label: string; asc: boolean } | null>(null);
  const [dragged, setDragged] = useState("");
  const [page, setPage] = useState(1);

  const ordered = order.map((label) => columns.find((c) => c.label === label)!);
  const sortColumn = columns.find((c) => c.label === sort?.label);
  const sorted = sortColumn
    ? [...rows].sort((a, b) =>
        String(sortColumn.value(a)).localeCompare(String(sortColumn.value(b)), undefined, { numeric: true }) * (sort!.asc ? 1 : -1))
    : rows;

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PER_PAGE;

  function drop(target: string) {
    if (!dragged || dragged === target) return;
    const next = order.filter((l) => l !== dragged);
    next.splice(order.indexOf(target), 0, dragged);
    setOrder(next);
    setDragged("");
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm max-sm:text-xs max-sm:[&_td]:px-2 max-sm:[&_th]:px-2 max-sm:[&_td_button]:px-2">
          <thead className="bg-muted text-xs uppercase">
            <tr>
              <th className="border-r border-border p-3">Sr. No.</th>
              {ordered.map((c) => (
                <th key={c.label} draggable className="border-r border-border p-3"
                  onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.label); setDragged(c.label); }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); drop(c.label); }}>
                  <button type="button" className="flex items-center gap-2 font-bold uppercase"
                    onClick={() => setSort({ label: c.label, asc: sort?.label === c.label ? !sort.asc : true })}>
                    <GripVertical className="size-4 cursor-grab text-muted-foreground max-sm:hidden" aria-hidden />
                    {c.label}
                    {sort?.label !== c.label ? <ChevronsUpDown className="size-4" /> : sort.asc ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                  </button>
                </th>
              ))}
              {actions && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((row, i) => (
              <tr key={rowKey(row)} className={i < start || i >= start + PER_PAGE ? "hidden print:table-row" : undefined}>
                <td className="p-3">{i + 1}</td>
                {ordered.map((c) => <td key={c.label} className="p-3">{c.render ? c.render(row) : c.value(row)}</td>)}
                {actions && <td className="space-x-2 p-3">{actions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">No records match. Change the search or filters.</p>
      ) : (
        <div className="flex items-center justify-between gap-2 print:hidden border-t border-border p-3 text-xs text-muted-foreground">
          <span>{start + 1} to {Math.min(start + PER_PAGE, rows.length)} of {rows.length}</span>
          <div className="flex items-center gap-2">
            <button type="button" className={pager} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
            <span>Page {current} of {pages}</span>
            <button type="button" className={pager} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}