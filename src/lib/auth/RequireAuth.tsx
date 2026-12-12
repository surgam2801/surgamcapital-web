import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { loginPath } from "./redirect";
import { useAuth } from "./use-auth";

/** Renders children for a signed-in investor; otherwise sends them to /login?next=<here>. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p role="status">Loading…</p>;
  if (!isAuthenticated) return <Navigate to={loginPath(location.pathname + location.search)} replace />;
  return children;
}
