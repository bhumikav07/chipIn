
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function PublicRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9FB]">
        <div className="w-8 h-8 border-4 border-[#4E2A7A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user) {
    const from = location.state?.from;

    const redirectTo = from
      ? `${from.pathname}${from.search || ""}${from.hash || ""}`
      : "/";

    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
