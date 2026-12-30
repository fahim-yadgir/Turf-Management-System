import { useState } from "react";
import { toast } from "sonner";
import AssignForm from "@/components/admin/subscriptions/AssignForm";
import PlanForm from "@/components/admin/subscriptions/PlanForm";
import Modal from "@/components/common/Modal";
import { useAdminList } from "@/features/admin/adminSlice";
import { statusOf, type Plan, type Subscription } from "@/features/admin/subscriptions";
import { cn } from "@/utils/cn";

const tabs = ["All", "Active", "Expired", "Upcoming expiry", "Plans"] as const;
const button = "min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-muted";
const primary = "min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground";
const colors = { Active: "text-success", Expiring: "text-warning", Expired: "text-destructive" };

type Dialog =
  | { type: "assign"; current?: Subscription }
  | { type: "view"; current: Subscription }
  | { type: "plan"; plan?: Plan }
  | null;

export default function AdminSubscriptions() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [subs, setSubs] = useAdminList("subs");
  const [plans, setPlans] = useAdminList("plans");
  const [owners] = useAdminList("owners");
  const [dialog, setDialog] = useState<Dialog>(null);
  const close = () => setDialog(null);

  const shown = subs.filter((s) => {
    const status = statusOf(s.expiry);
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
    toast.success(id ? "Subscription renewed" : "Plan assigned");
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
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Subscriptions</h1>
        <button type="button" className={primary} onClick={() => setDialog(tab === "Plans" ? { type: "plan" } : { type: "assign" })}>
          {tab === "Plans" ? "Add plan" : "Assign plan"}
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}
            className={cn(button, "shrink-0", tab === t && "border-primary bg-primary text-primary-foreground hover:bg-primary")}>
            {t}
          </button>
        ))}
      </div>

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
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {shown.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{s.business}</p>
                <p className="text-sm text-muted-foreground">{s.plan} plan, expires {s.expiry}</p>
                <p className={cn("text-sm font-medium", colors[statusOf(s.expiry)])}>{statusOf(s.expiry)}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className={button} onClick={() => setDialog({ type: "view", current: s })}>View</button>
                <button type="button" className={button} onClick={() => setDialog({ type: "assign", current: s })}>Renew</button>
              </div>
            </li>
          ))}
          {shown.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">No subscriptions in this tab.</li>}
        </ul>
      )}

      {dialog?.type === "assign" && (
        <Modal title={dialog.current ? "Renew subscription" : "Assign plan"} onClose={close}>
          <AssignForm businesses={dialog.current ? [dialog.current.business] : unassigned} plans={plans} current={dialog.current} onSave={saveSub} />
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
        </Modal>
      )}
    </div>
  );
}