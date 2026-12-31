import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import SimpleForm, { button, input, primary, type Field } from "@/components/owner/SimpleForm";
import { useHeaderSlot, useOwner, type Row } from "@/features/owner/data";

const tabs = ["Business", "Locations", "Grounds", "Rules", "Account"] as const;
const business: Field[] = [["name", "Business name", "text", true], ["owner", "Owner name", "text", true], ["mobile", "Mobile", "tel", true], ["email", "Email", "email"], ["description", "Description"]];
const location: Field[] = [["name", "Location name", "text", true], ["address", "Address", "text", true], ["contact", "Contact", "tel"], ["map", "Map coordinates"], ["status", "Status (Active / Inactive)"]];
const ground: Field[] = [["name", "Ground name", "text", true], ["sport", "Sport type", "text", true], ["size", "Ground size"], ["facilities", "Facilities"], ["price", "Weekday price per hour", "number", true], ["weekend", "Weekend price", "number"], ["peak", "Peak price", "number"], ["peakFrom", "Peak starts at", "time"], ["customDate", "Custom price date", "date"], ["customPrice", "Custom price", "number"], ["status", "Status (Active / Inactive)"]];
const rules: Field[] = [["open", "Opening time", "time", true], ["close", "Closing time", "time", true], ["minutes", "Slot duration (minutes)", "number", true], ["advance", "Advance payment (%)", "number"], ["notes", "Booking rules"]];
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function OwnerSettings() {
  const [data, save] = useOwner();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Business");
  const [picked, setPicked] = useState(data.locations[0]?.id ?? "");
  const [edit, setEdit] = useState<Row | null>(null);
  const slot = useHeaderSlot();
  const navigate = useNavigate();

  const isGround = tab === "Grounds";
  const list = isGround ? data.grounds.filter((g) => g.locationId === picked) : data.locations;

  function saveItem(item: Row) {
    const key = isGround ? "grounds" : "locations";
    const all = data[key];
    const next = { ...item, status: /^inactive$/i.test(item.status ?? "") ? "Inactive" : "Active" };
    save({ [key]: item.id ? all.map((x) => (x.id === item.id ? next : x)) : [...all, { ...next, id: crypto.randomUUID(), locationId: picked }] });
    setEdit(null);
    toast.success("Saved");
  }

  return (
    <div className="space-y-4 p-4">
      {slot && createPortal(<h1 className="text-lg font-semibold">Settings</h1>, slot)}
      <div className="flex flex-wrap gap-1">
        {tabs.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={t === tab ? primary : button}>{t}</button>)}
      </div>

      {(tab === "Locations" || isGround) && (
        <>
          <div className="flex gap-2">
            {isGround && (
              <select value={picked} onChange={(e) => setPicked(e.target.value)} aria-label="Location" className={input}>
                {data.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            )}
            <button type="button" className={`${primary} ml-auto shrink-0`} disabled={isGround && !picked} onClick={() => setEdit({})}>{isGround ? "Add ground" : "Add location"}</button>
          </div>
          <DataTable key={tab} rows={list} rowKey={(r) => r.id}
            columns={[
              { label: "Name", value: (r) => r.name },
              isGround ? { label: "Sport", value: (r) => r.sport } : { label: "Address", value: (r) => r.address },
              isGround ? { label: "Price", value: (r) => Number(r.price) } : { label: "Grounds", value: (r) => data.grounds.filter((g) => g.locationId === r.id).length },
              { label: "Status", value: (r) => r.status },
            ]}
            actions={(r) => <button type="button" className={button} onClick={() => setEdit(r)}>Edit</button>} />
        </>
      )}

      {(tab === "Business" || tab === "Rules") && (
        <section className="rounded-xl border border-border bg-card p-4">
          {tab === "Rules" && (
            <div className="mb-3 flex flex-wrap gap-2 text-sm">
              {dayNames.map((d, i) => (
                <label key={d} className="flex min-h-11 items-center gap-1">
                  <input type="checkbox" checked={data.rules.days.includes(String(i))}
                    onChange={(e) => save({ rules: { ...data.rules, days: e.target.checked ? data.rules.days + i : data.rules.days.replace(String(i), "") } })} /> {d}
                </label>
              ))}
            </div>
          )}
          <SimpleForm key={tab} fields={tab === "Business" ? business : rules} values={tab === "Business" ? data.business : data.rules}
            onSave={(v) => { save(tab === "Business" ? { business: v } : { rules: v }); toast.success("Saved"); }} />
        </section>
      )}

      {tab === "Account" && (
        <section className="space-y-2 rounded-xl border border-border bg-card p-4 text-sm">
          <p>Password change will be available once the backend is connected.</p>
          <button type="button" className={button} onClick={() => navigate("/login")}>Log out</button>
        </section>
      )}

      {edit && (
        <Modal title={`${edit.id ? "Edit" : "Add"} ${isGround ? "ground" : "location"}`} onClose={() => setEdit(null)}>
          <SimpleForm fields={isGround ? ground : location} values={edit} onSave={saveItem} />
        </Modal>
      )}
    </div>
  );
}