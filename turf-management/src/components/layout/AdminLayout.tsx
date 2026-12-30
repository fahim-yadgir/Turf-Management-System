import { Outlet } from "react-router";
import AdminSidebar from "@/components/layout/AdminSidebar";
import BottomNavigation from "@/components/layout/BottomNavigation";
import Header from "@/components/layout/Header";

export default function AdminLayout() {
  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <AdminSidebar />
      </aside>
      <Header />
      <main className="pb-20 lg:pb-0">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
}