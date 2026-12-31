import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import SimpleForm, { button, input } from "@/components/owner/SimpleForm";
import { useHeaderSlot, useOwner, type Row } from "@/features/owner/data";
import { pending, rupees, sum, useCustomers } from "@/features/owner/money";

export default function OwnerCustomers() {
  const [{ bookings, customers }, save] = useOwner();
  const all = useCustomers();
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<Row | null>(null);
  const [view, setView] = useState<Row | null>(null);
  const slot = useHeaderSlot();
  const historyOf = (mobile: string) => bookings.filter((b) => b.mobile === mobile);
  const shown = all.filter((c) => `${c.name} ${c.mobile}`.toLowerCase().includes(search.trim().toLowerCase()));

  function saveCustomer(data: Row) {
    if (!/^[6-9]\d{9}$/.test(data.mobile)) return void toast.error("Enter a 10-digit mobile number");
    if (all.some((c) => c.mobile === data.mobile && c.mobile !== edit?.mobile)) return void toast.error("That mobile number already exists");
    // bookings are linked by mobile, so move them if the number or name changes
    save({
      customers: [...customers.filter((c) => c.mobile !== edit?.mobile), { ...data, id: data.mobile }],
      bookings: bookings.map((b) => (edit?.mobile && b.mobile === edit.mobile ? { ...b, mobile: data.mobile, customer: data.name } : b)),
    });
    setEdit(null);
    toast.success("Customer saved");
  }

  return (
    <div className="space-y-4 p-4">
      {slot && createPortal(
        <>
          <h1 className="text-lg font-semibold">Customers</h1>
          <button type="button" className="h-9 rounded-lg bg-primary px-3 text-xs text-primary-foreground" onClick={() => setEdit({})}>Add customer</button>
        </>, slot)}
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or mobile" aria-label="Search customers" className={input} />
      <DataTable rows={shown} rowKey={(c) => c.id}
        columns={[
          { label: "Name", value: (c) => c.name },
          { label: "Mobile", value: (c) => c.mobile },
          { label: "Bookings", value: (c) => historyOf(c.mobile).length },
          { label: "Paid", value: (c) => sum(historyOf(c.mobile), (b) => b.paid) },
          { label: "Pending", value: (c) => sum(historyOf(c.mobile), pending) },
        ]}
        actions={(c) => (
          <>
            <button type="button" className={button} onClick={() => setView(c)}>View</button>
            <button type="button" className={button} onClick={() => setEdit(c)}>Edit</button>
          </>
        )} />
      {edit && (
        <Modal title={edit.id ? "Edit customer" : "Add customer"} onClose={() => setEdit(null)}>
          <SimpleForm fields={[["name", "Name", "text", true], ["mobile", "Mobile", "tel", true]]} values={edit} onSave={saveCustomer} />
        </Modal>
      )}
      {view && (
        <Modal title={view.name} onClose={() => setView(null)}>
          <p className="mb-2 text-sm">{view.mobile}<br />Pending: {rupees(sum(historyOf(view.mobile), pending))}</p>
          <ul className="divide-y divide-border text-sm">
            {historyOf(view.mobile).map((b) => <li key={b.id} className="py-2">{b.date} {b.time}, {rupees(b.amount)}, {b.status}</li>)}
          </ul>
          {!historyOf(view.mobile).length && <p className="text-sm">No bookings yet.</p>}
        </Modal>
      )}
    </div>
  );
}