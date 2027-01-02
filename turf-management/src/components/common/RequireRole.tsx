import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router";
import type { Role } from "@/features/auth/authSlice";
import type { RootState } from "@/store";

export default function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const user = useSelector((s: RootState) => s.auth.user);
  return user?.role === role ? children : <Navigate to="/login" replace />;
}