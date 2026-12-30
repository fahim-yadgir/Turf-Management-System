import { useState } from "react";
import { Outlet } from "react-router";
import AdminSidebar from "@/components/layout/AdminSidebar";
import BottomNavigation from "@/components/layout/BottomNavigation";
import Header from "@/components/layout/Header";
import MobileNavigation from "@/components/layout/MobileNavigation";

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <AdminSidebar />
      </aside>
      <MobileNavigation open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Header onMenuClick={() => setMenuOpen(true)} />
      <main className="mx-auto max-w-7xl pb-20 lg:pb-0">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
}