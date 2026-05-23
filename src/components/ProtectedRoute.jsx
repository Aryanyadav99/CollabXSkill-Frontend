import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const { authLoading, isAuthenticated } = useAuth();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.1),_transparent_28%),linear-gradient(180deg,_#f7f4fc_0%,_#f3effa_100%)] text-slate-600">
        <div className="rounded-full border border-slate-200 bg-white/85 px-5 py-3 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
          <p className="animate-pulse text-lg font-semibold">Checking auth...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
