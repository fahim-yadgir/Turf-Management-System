import { ArrowDown, ArrowUp, ChevronsUpDown, GripVertical, Plus } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { renameBusiness, useAdminList } from "@/features/admin/adminSlice";
import OwnerForm from "@/components/admin/owners/OwnerForm";
import Modal from "@/components/common/Modal";
import { rupees } from "@/features/admin/payments";
import { type Owner, type OwnerInput } from "@/features/admin/owners";

type Dialog =
  | { type: "add" }
  | { type: "edit" | "view" | "toggle"; owner: Owner }
  | null;

const button = "min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-muted";
const PAGE_SIZE = 15;

const columns = {
  sr: "Sr. No.",
  business: "Business",
  name: "Owner",
  mobile: "Mobile",
  plan: "Plan",
  active: "Status",
};
type Column = keyof typeof columns;
type SortKey = Exclude<Column, "sr">;

export default function AdminTurfOwners() {
  const [owners, setOwners] = useAdminList("owners");
  const [subs] = useAdminList("subs");
  const [payments] = useAdminList("payments");
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState(Object.keys(columns) as Column[]);
  const [dragged, setDragged] = useState<Column | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean } | null>(null);
  const close = () => setDialog(null);

  const shown = owners.filter(
    (o) =>
      `${o.business} ${o.name} ${o.mobile}`.toLowerCase().includes(search.trim().toLowerCase()) &&
      (status === "all" || o.active === (status === "active")),
  );

  // click a heading: ascending, then descending, then original order
  function sortBy(key: SortKey) {
    setSort((s) => (s?.key !== key ? { key, asc: true } : s.asc ? { key, asc: false } : null));
    setPage(1);
  }

  function moveColumn(target: Column) {
    if (!dragged || dragged === target) return;
    setOrder((list) => {
      const next = list.filter((c) => c !== dragged);
      next.splice(list.indexOf(target), 0, dragged);
      return next;
    });
    setDragged(null);
  }

  const text = (o: Owner, key: SortKey) => (key === "active" ? (o.active ? "Active" : "Inactive") : o[key]);
  const sorted = sort
    ? [...shown].sort((a, b) => text(a, sort.key).localeCompare(text(b, sort.key)) * (sort.asc ? 1 : -1))
    : shown;

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const first = (current - 1) * PAGE_SIZE;
  const rows = sorted.slice(first, first + PAGE_SIZE);

  function save(input: OwnerInput) {
    const { access, password, ...data } = input; // the password is never kept in the frontend
    const editingId = dialog?.type === "edit" ? dialog.owner.id : "";
    if (owners.some((o) => o.id !== editingId && o.business.toLowerCase() === data.business.toLowerCase())) {
      toast.error("That business name already exists");
      return;
    }
    if (dialog?.type === "edit") {
      const { id } = dialog.owner;
      dispatch(renameBusiness({ from: dialog.owner.business, to: data.business }));
      setOwners((list) => list.map((o) => (o.id === id ? { ...o, ...data } : o)));
      toast.success("Changes saved");
    } else {
      setOwners((list) => [{ ...data, id: crypto.randomUUID(), active: true }, ...list]);
      setPage(1);
      toast.success("Owner added");
    }
    close();
  }

  function toggle(owner: Owner) {
    setOwners((list) => list.map((o) => (o.id === owner.id ? { ...o, active: !o.active } : o)));
    toast.success(owner.active ? "Owner deactivated" : "Owner activated");
    close();
  }

  return (
    <div className="space-y-3 p-2">
      <div className="flex items-center gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search business, owner or mobile" aria-label="Search owners" className="min-h-11 min-w-0 flex-1 rounded-lg border border-border bg-card px-3 text-sm" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status" className="min-h-11 shrink-0 rounded-lg border border-border bg-card px-2 text-sm">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button type="button" onClick={() => setDialog({ type: "add" })} aria-label="Add owner" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" /> <span className="max-sm:hidden">Add owner</span>
        </button>
      </div>

      {/* rounded-lg keeps this card out of the hover animation in global.css */}
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              {order.map((c) => {
                const Arrow = sort?.key !== c ? ChevronsUpDown : sort.asc ? ArrowUp : ArrowDown;
                return (
                  <th key={c} draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", c); setDragged(c); }}
                    onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); moveColumn(c); }}
                    aria-sort={sort?.key === c ? (sort.asc ? "ascending" : "descending") : undefined}
                    className="border-r border-border px-2 py-3 font-semibold uppercase last:border-r-0">
                    <div className="flex items-center justify-between gap-1 whitespace-nowrap">
                      <span className="flex cursor-grab items-center gap-1"><GripVertical className="size-4 text-muted-foreground" aria-hidden />{columns[c]}</span>
                      {c !== "sr" && (
                        <button type="button" onClick={() => sortBy(c)} aria-label={`Sort by ${columns[c]}`} className="grid h-8 w-6 place-items-center rounded hover:bg-card">
                          <Arrow className="size-4" />
                        </button>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((o, i) => (
              <tr key={o.id} onClick={() => setDialog({ type: "view", owner: o })} className="cursor-pointer hover:bg-muted/50">
                {order.map((c) => (
                  <td key={c} className={c === "active" ? (o.active ? "px-2 py-3 text-success" : "px-2 py-3 text-destructive") : "px-2 py-3"}>
                    {c === "sr" ? first + i + 1 : c === "business" ? <button type="button" className="min-h-8 text-left font-medium">{text(o, c)}</button> : text(o, c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No owners match. Change the search or filter.</p>}
      </div>

      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground">
          {shown.length ? `${first + 1}–${first + rows.length} of ${shown.length}` : "0 owners"}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" className={`${button} disabled:opacity-50`} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pageCount}</span>
          <button type="button" className={`${button} disabled:opacity-50`} disabled={current === pageCount} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>

      {dialog?.type === "add" && (
        <Modal title="Add owner" onClose={close}><OwnerForm onSave={save} /></Modal>
      )}
      {(dialog?.type === "view" || dialog?.type === "edit") && (
        <Modal title={dialog.type === "edit" ? "Edit owner" : "Owner details"} onClose={close}>
          <div className="mb-4 flex gap-2 border-b border-border pb-4">
            {(["view", "edit"] as const).map((type) => (
              <button key={type} type="button" aria-pressed={dialog.type === type} onClick={() => setDialog({ type, owner: dialog.owner })}
                className={dialog.type === type ? "min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground" : button}>
                {type === "view" ? "View" : "Edit"}
              </button>
            ))}
            <button type="button" className={`${button} ml-auto`} onClick={() => setDialog({ type: "toggle", owner: dialog.owner })}>
              {dialog.owner.active ? "Deactivate" : "Activate"}
            </button>
          </div>
          <p className={`mb-3 text-sm font-medium ${dialog.owner.active ? "text-success" : "text-destructive"}`}>{dialog.owner.active ? "Active" : "Inactive"}</p>
          <OwnerForm key={`${dialog.type}-${dialog.owner.id}`} initial={dialog.owner} readOnly={dialog.type === "view"} onSave={save} />
          {dialog.type === "view" && (<>
          <h3 className="mb-2 mt-5 font-semibold">Subscription</h3>
          <p className="text-sm">
            {subs.filter((x) => x.business === dialog.owner.business).map((x) => `${x.plan} plan, expires ${x.expiry}`).join("; ") || "No subscription yet."}
          </p>
          <h3 className="mb-2 mt-5 font-semibold">Payment history</h3>
          <ul className="space-y-2 text-sm">
            {payments.filter((p) => p.owner === dialog.owner.business).map((p) => (
              <li key={p.id} className="flex justify-between"><span>{p.date}, {p.status}</span><span>{rupees(p.amount)}</span></li>
            ))}
          </ul>
          {!payments.some((p) => p.owner === dialog.owner.business) && <p className="text-sm">No payments yet.</p>}
          </>)}
        </Modal>
      )}
      {dialog?.type === "toggle" && (
        <Modal title={dialog.owner.active ? "Deactivate owner?" : "Activate owner?"} onClose={() => setDialog({ type: "view", owner: dialog.owner })}>
          <p className="mb-4 text-sm">{dialog.owner.business} will be marked {dialog.owner.active ? "inactive" : "active"}.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className={button} onClick={() => setDialog({ type: "view", owner: dialog.owner })}>Cancel</button>
            <button type="button" onClick={() => toggle(dialog.owner)} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
              {dialog.owner.active ? "Deactivate" : "Activate"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}