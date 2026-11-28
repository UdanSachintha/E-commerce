import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, LogOut } from "lucide-react";
import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);

    try {
      await logout();

      toast.success("Signed out successfully.");

      navigate("/login", { replace: true });

    } catch {
      toast.error("Unable to sign out.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen
      items-center justify-center bg-background p-6">

      <div className="w-full max-w-xl rounded-2xl
        border border-border bg-white p-10 text-center">

        <div className="mx-auto flex h-20 w-20
          items-center justify-center rounded-full
          bg-soft-green text-primary">

          <ShieldCheck size={40} />

        </div>

        <h1 className="mt-6 font-display text-3xl">
          Admin Dashboard
        </h1>

        <p className="mt-3 text-muted">
          Welcome, {user.fullName}
        </p>

        <p className="mt-5 rounded-lg bg-soft-green
          p-4 text-sm text-primary">
          Administrator authentication successful.
        </p>

        <p className="mt-5 text-sm text-muted">
          Product management, inventory, orders and
          analytics will be implemented in future stages.
        </p>

        <button
          onClick={handleLogout}
          disabled={loading}
          className="mx-auto mt-8 flex items-center
            gap-2 rounded-md bg-primary px-6
            py-3 text-sm text-white disabled:opacity-50"
        >
          <LogOut size={17} />

          {loading ? "Signing out..." : "Sign out"}
        </button>

      </div>

    </main>
  );
}