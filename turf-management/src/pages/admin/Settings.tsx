import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import SettingsForm from "@/components/admin/settings/SettingsForm";
import { loggedOut } from "@/features/auth/authSlice";
import { cn } from "@/utils/cn";

const tabs = ["Platform Profile", "Admin Profile", "Password", "Security", "Preferences"] as const;

const required = z.string().trim().min(2, "Required");
const email = z.string().trim().email("Enter a valid email");
const mobile = z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number");

const platformSchema = z.object({ platform: required, supportEmail: email, supportMobile: mobile });
const adminSchema = z.object({ name: required, email, mobile });
const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "Use at least 8 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { message: "Passwords do not match", path: ["confirm"] });

export default function AdminSettings() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Platform Profile");
  const [platform, setPlatform] = useState<Record<string, string>>({ platform: "Turf Management", supportEmail: "support@example.com", supportMobile: "9000000000" });
  const [admin, setAdmin] = useState<Record<string, string>>({ name: "Admin", email: "admin@example.com", mobile: "9000000000" });
  const [emailAlerts, setEmailAlerts] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("header-slot")), []);

  return (
    <div className="max-w-2xl space-y-4 p-4 lg:p-6">
      {slot && createPortal(<h1 className="text-lg font-semibold">Settings</h1>, slot)}

      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}
            className={cn("min-h-11 shrink-0 rounded-lg border border-border px-3 text-sm", tab === t && "border-primary bg-primary text-primary-foreground")}>
            {t}
          </button>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-4">
        {tab === "Platform Profile" && (
          <SettingsForm key="platform" schema={platformSchema} values={platform} submit="Save changes"
            fields={[{ name: "platform", label: "Platform name" }, { name: "supportEmail", label: "Support email", type: "email" }, { name: "supportMobile", label: "Support mobile", type: "tel" }]}
            onSave={(data) => { setPlatform(data); toast.success("Platform profile saved"); }} />
        )}
        {tab === "Admin Profile" && (
          <SettingsForm key="admin" schema={adminSchema} values={admin} submit="Save changes"
            fields={[{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "mobile", label: "Mobile number", type: "tel" }]}
            onSave={(data) => { setAdmin(data); toast.success("Admin profile saved"); }} />
        )}
        {tab === "Password" && (
          <SettingsForm key="password" schema={passwordSchema} values={{ current: "", next: "", confirm: "" }} submit="Change password"
            fields={[{ name: "current", label: "Current password", type: "password" }, { name: "next", label: "New password", type: "password" }, { name: "confirm", label: "Confirm new password", type: "password" }]}
            onSave={() => toast.info("Password is not changed yet. This needs the backend.")} />
        )}
        {tab === "Security" && (
          <div className="space-y-3 text-sm">
            <p>Log out if you are using a shared device.</p>
            <button type="button" className="min-h-11 rounded-lg border border-destructive px-4 text-destructive"
              onClick={() => { dispatch(loggedOut()); navigate("/login"); }}>
              Log out
            </button>
          </div>
        )}
        {tab === "Preferences" && (
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />
            Email me about expiring subscriptions
          </label>
        )}
      </section>
    </div>
  );
}