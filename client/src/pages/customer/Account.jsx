
import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

import AccountSidebar from
  "../../components/account/AccountSidebar";

import AccountOverview from
  "../../components/account/AccountOverview";

import PersonalDetails from
  "../../components/account/PersonalDetails";

import AddressManagement from
  "../../components/account/AddressManagement";

import AccountSecurity from
  "../../components/account/AccountSecurity";

const validTabs = [
  "overview",
  "profile",
  "addresses",
  "security",
];

export default function Account() {
  const { user, logout, loading } =
    useAuth();

  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const reduceMotion =
    useReducedMotion();

  const [loggingOut, setLoggingOut] =
    useState(false);

  // Get active section from URL

  const requestedTab =
    searchParams.get("tab") ||
    "overview";

  const activeTab =
    validTabs.includes(requestedTab)
      ? requestedTab
      : "overview";

  // Update browser tab title

  useEffect(() => {
    const previousTitle =
      document.title;

    document.title =
      "My Account | VELORA";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  // Sign out customer

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {

      await logout(() => {

        navigate("/", {
          replace: true,
          flushSync: true,
        });

      });

      toast.success(
        "Signed out successfully."
      );

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to log out. Please try again."
      );

    } finally {

      setLoggingOut(false);

    }
  };

  // Loading state

  if (loading) {
    return (
      <div className="flex min-h-[400px]
        items-center justify-center">

        <div
          role="status"
          aria-label="Loading account"
          className="h-10 w-10 animate-spin
            rounded-full border-4
            border-soft-green
            border-t-primary"
        />

      </div>
    );
  }

  // ProtectedRoute handles unauthenticated users

  if (!user) return null;

  // Render selected account section

  const renderContent = () => {
    switch (activeTab) {

      case "profile":
        return (
          <PersonalDetails
            key={user.id || user.email}
            user={user}
          />
        );

      case "addresses":
        return <AddressManagement />;

      case "security":
        return (
          <AccountSecurity user={user} />
        );

      default:
        return (
          <AccountOverview user={user} />
        );
    }
  };

  return (
    <div className="w-full space-y-8
      pb-8 lg:space-y-10">

      {/* Page heading */}

      <header>

        <Link
          to="/shop"
          className="mb-6 inline-flex
            items-center gap-2 text-sm
            text-muted hover:text-primary"
        >

          <ArrowLeft size={17} />

          Back to Shop

        </Link>

        <p className="mb-3 text-[11px]
          font-medium uppercase
          tracking-[0.25em] text-muted">

          Your personal space

        </p>

        <h1 className="font-serif text-4xl
          text-heading sm:text-5xl">

          My Account

        </h1>

        <p className="mt-4 text-sm
          leading-7 text-muted">

          Manage your profile and shopping
          experience in one place.

        </p>

      </header>

      {/* Account layout */}

      <div className="grid items-start
        gap-6 lg:grid-cols-[260px_minmax(0,1fr)]
        xl:grid-cols-[290px_minmax(0,1fr)]
        xl:gap-8">

        {/* Sidebar */}

        <AccountSidebar
          user={user}
          activeTab={activeTab}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        {/* Main account content */}

        <motion.main
          key={activeTab}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration:
              reduceMotion ? 0 : 0.35,
          }}
          className="min-w-0"
        >

          {renderContent()}

        </motion.main>

      </div>

    </div>
  );
}
