import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import { LoadingScreen } from "../shared/components/LoadingScreen";

export function ProtectedRoute({
  children,
  requiredRoles = null,
  fallback = "/login",
}) {
  const { user, profile, loading, profileLoaded, hasRole } = useAuth();
  const location = useLocation();

  // Only show loading on initial load, not when returning to tab
  if (loading && !profileLoaded && !user) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to={fallback} state={{ from: location }} replace />;
  }

  if (!profile) {
    return <Navigate to={fallback} replace />;
  }

  if (profile.is_active === false) {
    return <Navigate to="/login" state={{ accountPending: true }} replace />;
  }

  if (requiredRoles && !hasRole(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
