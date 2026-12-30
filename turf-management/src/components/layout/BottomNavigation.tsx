import { NavLink } from "react-router";
import { adminNav } from "@/constants/adminNav";

export default function BottomNavigation() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      {adminNav.slice(0, 5).map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center text-[10px] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
          <Icon className="size-5" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}