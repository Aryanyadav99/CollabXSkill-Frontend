import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getProfileByUserId } from "../api/userProfile";
import { useAuth } from "../context/AuthContext";

/**
 * Requires user to have a profile before accessing protected routes
 * Redirects to /profile/setup if profile doesn't exist
 */
const RequireOnboarding = () => {
  const { user } = useAuth();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Get userId from auth context
        const userId = user?.id || user?.userId;

        if (!userId) {
          if (!cancelled) setStatus("no-user");
          return;
        }

        // Check if profile exists - GET /api/userProfiles/{userId}
        const profile = await getProfileByUserId(userId);

        if (!cancelled) {
          setStatus(profile ? "ok" : "missing");
        }
      } catch (error) {
        console.error("Profile check error:", error);
        if (!cancelled) setStatus("missing");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.userId]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-slate-300">
        Loading your profile…
      </div>
    );
  }

  if (status === "no-user") {
    return <Navigate to="/login" replace />;
  }

  if (status === "missing") {
    return <Navigate to="/profile/setup" replace />;
  }

  return <Outlet />;
};

export default RequireOnboarding;
