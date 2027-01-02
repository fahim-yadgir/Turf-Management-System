import { createBrowserRouter, Navigate } from "react-router";
import AdminLayout from "@/components/layout/AdminLayout";
import OwnerLayout from "@/components/layout/OwnerLayout";
import RequireRole from "@/components/common/RequireRole";
import ErrorState from "@/components/common/ErrorState";
import Login from "@/pages/auth/Login";
import NotFound from "@/pages/NotFound";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminTurfOwners from "@/pages/admin/TurfOwners";
import AdminSubscriptions from "@/pages/admin/Subscriptions";
import AdminPayments from "@/pages/admin/Payments";
import AdminReports from "@/pages/admin/Reports";
import AdminSettings from "@/pages/admin/Settings";
import OwnerDashboard from "@/pages/owner/Dashboard";
import OwnerBookings from "@/pages/owner/Bookings";
import OwnerCustomers from "@/pages/owner/Customers";
import OwnerFinance from "@/pages/owner/Finance";
import OwnerReports from "@/pages/owner/Reports";
import OwnerSettings from "@/pages/owner/Settings";

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/login" replace /> },
  { path: "/login", element: <Login /> },
  {
    path: "/admin",
    errorElement: <ErrorState />,
    element: <RequireRole role="super_admin"><AdminLayout /></RequireRole>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: "dashboard", element: <AdminDashboard /> },
      { path: "owners", element: <AdminTurfOwners /> },
      { path: "subscriptions", element: <AdminSubscriptions /> },
      { path: "payments", element: <AdminPayments /> },
      { path: "reports", element: <AdminReports /> },
      { path: "settings", element: <AdminSettings /> },
    ],
  },
  {
    path: "/owner",
    errorElement: <ErrorState />,
    element: <RequireRole role="turf_owner"><OwnerLayout /></RequireRole>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: "dashboard", element: <OwnerDashboard /> },
      { path: "bookings", element: <OwnerBookings /> },
      { path: "customers", element: <OwnerCustomers /> },
      { path: "finance", element: <OwnerFinance /> },
      { path: "reports", element: <OwnerReports /> },
      { path: "settings", element: <OwnerSettings /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);