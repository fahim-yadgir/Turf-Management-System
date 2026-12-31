import { ChartColumn, CalendarDays, LayoutDashboard, Plus, Settings, Users, Wallet } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";

const nav = [
  ["dashboard", "Dashboard", LayoutDashboard], ["bookings", "Bookings", CalendarDays], ["customers", "Customers", Users],
  ["finance", "Finance", Wallet], ["reports", "Reports", ChartColumn], ["settings", "Settings", Settings],
] as const;

export default function OwnerLayout() {
  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-primary p-3 text-primary-foreground lg:block">
        <p className="px-2 py-3 text-lg font-semibold">Turf Management</p>
        {nav.map(([to, label, Icon]) => (
          <NavLink key={to} to={`/owner/${to}`} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${isActive ? "bg-white/15 font-semibold" : "text-white/75 hover:bg-white/10"}`}>
            <Icon className="size-5" aria-hidden /> {label}
          </NavLink>
        ))}
      </aside>
      <header className="sticky top-0 z-10 flex min-h-16 items-center border-b border-border bg-card px-3 lg:px-6">
        <div id="header-slot" className="flex min-w-0 items-center gap-2" />
        <Link to="/owner/settings" aria-label="Profile settings" className="ml-auto grid size-9 place-items-center rounded-full bg-primary text-sm text-primary-foreground">O</Link>
      </header>
      <main className="pb-36 lg:pb-20">
        <Outlet />
      </main>
      <Link to="/owner/bookings?new=1" className="fixed bottom-20 right-4 z-10 flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-lg lg:bottom-6">
        <Plus className="size-5" /> New Booking
      </Link>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-6 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {nav.map(([to, label, Icon]) => (
          <NavLink key={to} to={`/owner/${to}`} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center text-[9px] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
            <Icon className="size-5" aria-hidden /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}