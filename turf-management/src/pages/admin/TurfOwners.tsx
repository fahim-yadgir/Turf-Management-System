import { Plus } from "lucide-react";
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

export default function AdminTurfOwners() {
  const [owners, setOwners] = useAdminList("owners");
  const [subs] = useAdminList("subs");
  const [payments] = useAdminList("payments");
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [dialog, setDialog] = useState<Dialog>(null);
  const close = () => setDialog(null);

  const shown = owners.filter(
    (o) =>
      `${o.business} ${o.name} ${o.mobile}`.toLowerCase().includes(search.trim().toLowerCase()) &&
      (status === "all" || o.active === (status === "active")),
  );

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
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Turf Owners</h1>
        <button type="button" onClick={() => setDialog({ type: "add" })} className="flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" /> Add owner
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search business, owner or mobile" aria-label="Search owners" className="min-h-11 flex-1 rounded-lg border border-border bg-card px-3" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="min-h-11 rounded-lg border border-border bg-card px-3">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full md:min-w-[640px] text-left text-sm">
          <thead className="bg-muted max-md:hidden">
            <tr>{["Business", "Owner", "Plan", "Status", "Actions"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((o) => (
              <tr key={o.id} className="max-md:block max-md:py-2">
                <td className="max-md:block p-3 font-medium">{o.business}</td>
                <td className="max-md:block p-3">{o.name}<br /><span className="text-muted-foreground">{o.mobile}</span></td>
                <td className="max-md:block p-3">{o.plan}</td>
                <td className={o.active ? "p-3 text-success max-md:block" : "p-3 text-destructive max-md:block"}>{o.active ? "Active" : "Inactive"}</td>
                <td className="max-md:block space-x-2 whitespace-nowrap p-3">
                  <button type="button" className={button} onClick={() => setDialog({ type: "view", owner: o })}>View</button>
                  <button type="button" className={button} onClick={() => setDialog({ type: "edit", owner: o })}>Edit</button>
                  <button type="button" className={button} onClick={() => setDialog({ type: "toggle", owner: o })}>{o.active ? "Deactivate" : "Activate"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No owners match. Change the search or filter.</p>}
      </div>

      {dialog?.type === "add" && (
        <Modal title="Add owner" onClose={close}><OwnerForm onSave={save} /></Modal>
      )}
      {dialog?.type === "edit" && (
        <Modal title="Edit owner" onClose={close}><OwnerForm initial={dialog.owner} onSave={save} /></Modal>
      )}
      {dialog?.type === "view" && (
        <Modal title="Owner details" onClose={close} drawer>
          <dl className="space-y-3 text-sm">
            {[
              ["Business", dialog.owner.business],
              ["Owner", dialog.owner.name],
              ["Email", dialog.owner.email],
              ["Mobile", dialog.owner.mobile],
              ["Address", dialog.owner.address],
              ["Subscription plan", dialog.owner.plan],
              ["Status", dialog.owner.active ? "Active" : "Inactive"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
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
        </Modal>
      )}
      {dialog?.type === "toggle" && (
        <Modal title={dialog.owner.active ? "Deactivate owner?" : "Activate owner?"} onClose={close}>
          <p className="mb-4 text-sm">{dialog.owner.business} will be marked {dialog.owner.active ? "inactive" : "active"}.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className={button} onClick={close}>Cancel</button>
            <button type="button" onClick={() => toggle(dialog.owner)} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
              {dialog.owner.active ? "Deactivate" : "Activate"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}