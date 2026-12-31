import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import AssignForm from "@/components/admin/subscriptions/AssignForm";
import PlanForm from "@/components/admin/subscriptions/PlanForm";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import { useAdminList } from "@/features/admin/adminSlice";
import { statusOf, today, type Plan, type Subscription } from "@/features/admin/subscriptions";
import { cn } from "@/utils/cn";

const tabs = ["All", "Active", "Expired", "Upcoming expiry", "Plans"] as const;
const button = "min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-muted";
const primary = "min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground";
const colors = { Active: "text-success", Expiring: "text-warning", Expired: "text-destructive" };

type Dialog =
  | { type: "assign"; current?: Subscription; edit?: boolean }
  | { type: "view"; current: Subscription }
  | { type: "plan"; plan?: Plan }
  | null;

const daysLeft = (expiry: string) => Math.round((Date.parse(expiry) - Date.parse(today())) / 86_400_000);

export default function AdminSubscriptions() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [subs, setSubs] = useAdminList("subs");
  const [plans, setPlans] = useAdminList("plans");
  const [owners] = useAdminList("owners");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [days, setDays] = useState(0); // 0 means any
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("header-slot")), []);
  const close = () => setDialog(null);
  const dayOptions = tab === "Active" ? [7, 15, 30, 60, 90] : tab === "Upcoming expiry" ? [7, 15, 30] : [];

  const shown = subs.filter((s) => {
    const status = statusOf(s.expiry);
    if (dayOptions.length && days && daysLeft(s.expiry) > days) return false;
    if (tab === "Active") return status !== "Expired";
    if (tab === "Expired") return status === "Expired";
    if (tab === "Upcoming expiry") return status === "Expiring";
    return true;
  });

  const unassigned = owners.filter((o) => o.active).map((o) => o.business).filter((b) => !subs.some((s) => s.business === b));

  function saveSub(data: Omit<Subscription, "id">) {
    const id = dialog?.type === "assign" ? dialog.current?.id : undefined;
    setSubs((list) =>
      id ? list.map((s) => (s.id === id ? { ...data, id } : s)) : [...list, { ...data, id: crypto.randomUUID() }],
    );
    toast.success(dialog?.type === "assign" && dialog.edit ? "Changes saved" : id ? "Subscription renewed" : "Plan assigned");
    close();
  }

  function savePlan(data: Omit<Plan, "id">) {
    const id = dialog?.type === "plan" ? dialog.plan?.id : undefined;
    setPlans((list) =>
      id ? list.map((p) => (p.id === id ? { ...data, id } : p)) : [...list, { ...data, id: crypto.randomUUID() }],
    );
    toast.success("Plan saved");
    close();
  }

  return (
    <div className="space-y-4 p-4 lg:p-6">
      {slot && createPortal(
        <>
          <h1 className="truncate text-lg font-semibold">Subscriptions</h1>
          <button type="button" className="h-9 shrink-0 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground"
            onClick={() => setDialog(tab === "Plans" ? { type: "plan" } : { type: "assign" })}>
            {tab === "Plans" ? "Add plan" : "Assign plan"}
          </button>
        </>,
        slot,
      )}

      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => { setTab(t); setDays(0); }} aria-pressed={tab === t}
            className={cn(button, "shrink-0", tab === t && "border-primary bg-primary text-primary-foreground hover:bg-primary")}>
            {t}
          </button>
        ))}
      </div>

      {dayOptions.length > 0 && (
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Days left" className="h-9 rounded-lg border border-border bg-card px-2 text-xs">
          <option value={0}>Any days left</option>
          {dayOptions.map((d) => <option key={d} value={d}>{d} days or less</option>)}
        </select>
      )}

      {tab === "Plans" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {plans.map((p) => (
            <div key={p.id} className="rounded-xl border border-border bg-card p-4">
              <h2 className="font-semibold">{p.name}</h2>
              <p className="text-2xl font-semibold text-warning">₹{p.price.toLocaleString("en-IN")}</p>
              <p className="text-sm text-muted-foreground">{p.months} month(s). {p.features}</p>
              <p className="my-2 text-sm">{p.active ? "Active" : "Inactive"}</p>
              <button type="button" className={button} onClick={() => setDialog({ type: "plan", plan: p })}>Edit</button>
            </div>
          ))}
        </div>
      ) : (
        <DataTable
          rows={shown}
          rowKey={(s) => s.id}
          columns={[
            { label: "Business", value: (s) => s.business },
            { label: "Plan", value: (s) => s.plan },
            { label: "Start", value: (s) => s.start },
            { label: "Expiry", value: (s) => s.expiry },
            { label: "Days left", value: (s) => Math.max(0, daysLeft(s.expiry)) },
            { label: "Status", value: (s) => statusOf(s.expiry), render: (s) => <span className={colors[statusOf(s.expiry)]}>{statusOf(s.expiry)}</span> },
          ]}
          actions={(s) => (
            <>
              <button type="button" className={button} onClick={() => setDialog({ type: "view", current: s })}>View</button>
              <button type="button" className={button} onClick={() => setDialog({ type: "assign", current: s })}>Renew</button>
            </>
          )}
        />
      )}

      {dialog?.type === "assign" && (
        <Modal key={dialog.edit ? "edit" : "assign"} title={dialog.edit ? "Edit subscription" : dialog.current ? "Renew subscription" : "Assign plan"} onClose={close}>
          <AssignForm businesses={dialog.current ? [dialog.current.business] : unassigned} plans={plans} current={dialog.current} edit={dialog.edit} onSave={saveSub} />
        </Modal>
      )}
      {dialog?.type === "plan" && (
        <Modal title={dialog.plan ? "Edit plan" : "Add plan"} onClose={close}>
          <PlanForm initial={dialog.plan} onSave={savePlan} />
        </Modal>
      )}
      {dialog?.type === "view" && (
        <Modal title="Subscription details" onClose={close} drawer>
          <dl className="space-y-3 text-sm">
            {[
              ["Business", dialog.current.business],
              ["Plan", dialog.current.plan],
              ["Start date", dialog.current.start],
              ["Expiry date", dialog.current.expiry],
              ["Status", statusOf(dialog.current.expiry)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className={`${primary} mt-5 w-full`} onClick={() => setDialog({ type: "assign", current: dialog.current, edit: true })}>
            Edit
          </button>
        </Modal>
      )}
    </div>
  );
}