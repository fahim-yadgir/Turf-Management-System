import { NavLink } from "react-router";
import { adminNav } from "@/constants/adminNav";
import { cn } from "@/utils/cn";

export default function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      <p className="px-5 py-5 text-lg font-semibold">Turf Management</p>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {adminNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm",
                isActive ? "bg-white/15 font-semibold" : "text-white/75 hover:bg-white/10",
              )
            }
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}