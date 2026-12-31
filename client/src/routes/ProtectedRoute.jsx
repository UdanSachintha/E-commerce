
import {
  Navigate,
  Outlet,
} from "react-router-dom";

import {
  LoaderCircle,
  CircleAlert,
  RefreshCw,
} from "lucide-react";

import useAuth from "../features/auth/hooks/useAuth";
import { getAuthRedirect } from "../features/auth/utils/authRedirect";

export default function ProtectedRoute({
  children,
  allowedRoles,
}) {
  const {
    user,
    loading,
    sessionError,
    checkAuth,
  } = useAuth();

  // 1. Wait until authentication is checked
  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col
          items-center justify-center gap-4
          bg-background"
      >
        <LoaderCircle
          size={38}
          className="animate-spin text-primary"
        />

        <p className="text-sm text-muted">
          Checking your session...
        </p>
      </div>
    );
  }

  // 2. Handle authentication server errors
  if (sessionError) {
    return (
      <div
        className="flex min-h-screen
          items-center justify-center
          bg-background p-5"
      >
        <div
          className="w-full max-w-md rounded-2xl
            border border-border bg-white
            p-8 text-center shadow-sm"
        >
          <CircleAlert
            size={40}
            className="mx-auto mb-4 text-primary"
          />

          <h2 className="font-serif text-2xl text-heading">
            Unable to verify your session
          </h2>

          <p className="mt-3 text-sm text-muted">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={checkAuth}
            className="mx-auto mt-6 inline-flex
              items-center gap-2 rounded-lg
              bg-primary px-6 py-3 text-white
              transition hover:opacity-90"
          >
            <RefreshCw size={17} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  // 3. Redirect unauthenticated visitors
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 4. Check whether the role is permitted
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={getAuthRedirect(user)}
        replace
      />
    );
  }

  // 5. Allow access
  return children ?? <Outlet />;
}
