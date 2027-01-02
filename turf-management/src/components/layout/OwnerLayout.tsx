import { CalendarClock, IndianRupee, LandPlot, LogOut, Plus, Settings, Trophy, UserRound, UsersRound, Volleyball } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { toast } from "sonner";
import { loggedOut } from "@/features/auth/authSlice";

const nav = [
  ["dashboard", "Dashboard", LandPlot], ["bookings", "Bookings", CalendarClock], ["customers", "Customers", UsersRound],
  ["finance", "Finance", IndianRupee], ["reports", "Reports", Trophy], ["settings", "Settings", Settings],
] as const;

export default function OwnerLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function logout() {
    dispatch(loggedOut());
    toast.success("Logged out");
    navigate("/login");
  }

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-primary p-3 text-primary-foreground lg:block">
        <p className="flex items-center gap-2 px-2 py-3 text-lg font-semibold"><Volleyball className="size-6" aria-hidden /> Turf Management</p>
        {nav.map(([to, label, Icon]) => (
          <NavLink key={to} to={`/owner/${to}`} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${isActive ? "bg-white/15 font-semibold" : "text-white/75 hover:bg-white/10"}`}>
            <Icon className="size-5" aria-hidden /> {label}
          </NavLink>
        ))}
      </aside>
      <header className="sticky top-0 z-10 flex min-h-16 items-center border-b border-border bg-card px-3 lg:px-6">
        <div id="header-slot" className="flex min-w-0 items-center gap-2" />
        <div className="relative ml-auto">
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Profile menu" aria-expanded={menuOpen}
            className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
            <UserRound className="size-5" aria-hidden />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
              <Link to="/owner/settings" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center gap-2 px-4 text-sm hover:bg-muted">
                <Settings className="size-4" aria-hidden /> Settings
              </Link>
              <button type="button" onClick={logout} className="flex min-h-11 w-full items-center gap-2 px-4 text-sm hover:bg-muted">
                <LogOut className="size-4" aria-hidden /> Logout
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="pb-36 lg:pb-20">
        <Outlet />
      </main>
      <Link to="/owner/bookings?new=1" className="fixed bottom-20 right-4 z-10 flex h-10 items-center gap-1 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground shadow-lg lg:bottom-6">
        <Plus className="size-4" /> New Booking
      </Link>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {nav.filter(([to]) => to !== "settings").map(([to, label, Icon]) => (
          <NavLink key={to} to={`/owner/${to}`} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center text-[9px] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
            <Icon className="size-5" aria-hidden /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}