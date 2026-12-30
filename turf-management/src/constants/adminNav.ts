import { ChartColumn, CreditCard, LayoutDashboard, Settings, Users, Wallet } from "lucide-react";

export const adminNav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/owners", label: "Turf Owners", icon: Users },
  { to: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { to: "/admin/payments", label: "Payments", icon: Wallet },
  { to: "/admin/reports", label: "Reports", icon: ChartColumn },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];