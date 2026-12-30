import { Bell, ChevronDown, LogOut, Settings } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router";
import { useAdminList } from "@/features/admin/adminSlice";
import { statusOf } from "@/features/admin/subscriptions";
import PeriodFilter from "@/components/admin/dashboard/PeriodFilter";
import { loggedOut } from "@/features/auth/authSlice";

const iconButton = "grid size-11 place-items-center rounded-lg hover:bg-muted";
const menuItem = "flex min-h-11 w-full items-center gap-2 px-4 text-sm hover:bg-muted";

export default function Header() {
  const [profileOpen, setProfileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [subs] = useAdminList("subs");
  const [payments] = useAdminList("payments");
  const alerts = [
    ...subs.filter((s) => statusOf(s.expiry) !== "Active").map((s) => ({ to: "/admin/subscriptions", text: `${s.business}: ${statusOf(s.expiry).toLowerCase()}, ${s.expiry}` })),
    ...payments.filter((p) => p.status === "Pending").map((p) => ({ to: "/admin/payments", text: `${p.owner}: payment pending` })),
  ];
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function logout() {
    dispatch(loggedOut());
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center py-1 gap-2 border-b border-border bg-card px-3 lg:px-6">
      {pathname === "/admin/dashboard" && (
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <PeriodFilter />
        </div>
      )}

      {pathname === "/admin/owners" && <h1 className="text-lg font-semibold">Turf Owners</h1>}

      <button
        type="button"
        onClick={() => { setAlertsOpen((v) => !v); setProfileOpen(false); }}
        aria-expanded={alertsOpen}
        aria-label="Notifications"
        className={`${iconButton} relative ml-auto shrink-0`}
      >
        <Bell className="size-5" />
        {alerts.length > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-none text-white">{alerts.length}</span>}
      </button>
      {alertsOpen && (
        <div className="absolute right-3 top-full mt-1 max-h-[60dvh] w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-border bg-card py-2 shadow-lg">
          {alerts.map((a) => <Link key={a.text} to={a.to} onClick={() => setAlertsOpen(false)} className={`${menuItem} py-2`}>{a.text}</Link>)}
          {alerts.length === 0 && <p className="px-4 py-2 text-sm">No new notifications</p>}
        </div>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => { setProfileOpen((v) => !v); setAlertsOpen(false); }}
          aria-expanded={profileOpen}
          aria-label="Profile menu"
          className="flex h-11 items-center gap-1 rounded-lg px-2 hover:bg-muted"
        >
          <span className="grid size-8 place-items-center rounded-full bg-primary text-sm text-primary-foreground">
            A
          </span>
          <ChevronDown className="size-4" />
        </button>
        {profileOpen && (
          <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
            <Link to="/admin/settings" onClick={() => setProfileOpen(false)} className={menuItem}>
              <Settings className="size-4" /> Settings
            </Link>
            <button type="button" onClick={logout} className={menuItem}>
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}