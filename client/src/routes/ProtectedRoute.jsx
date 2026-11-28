import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import useAuth from "../hooks/useAuth";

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

  if (loading) {
    return (
      <div className="flex min-h-[70vh]
        items-center justify-center">

        <LoaderCircle
          size={32}
          className="animate-spin text-primary"
        />

      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="flex min-h-[70vh] flex-col
        items-center justify-center gap-4 p-6">

        <p className="text-muted">{sessionError}</p>

        <button
          onClick={checkAuth}
          className="rounded-md bg-primary
            px-5 py-3 text-white"
        >
          Try again
        </button>

      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
}