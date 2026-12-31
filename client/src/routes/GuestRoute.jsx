
import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import useAuth from "../features/auth/hooks/useAuth";
import { getAuthRedirect } from "../features/auth/utils/authRedirect";

export default function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-screen
          items-center justify-center
          bg-background"
      >
        <LoaderCircle
          size={38}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={getAuthRedirect(user)}
        replace
      />
    );
  }

  return children ?? <Outlet />;
}
