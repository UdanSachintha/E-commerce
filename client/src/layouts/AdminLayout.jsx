
import { useEffect, useRef, useState } from "react";

import { Outlet, useLocation } from
  "react-router-dom";

import AdminSidebar from
  "../features/admin/components/AdminSidebar";

import AdminHeader from
  "../features/admin/components/AdminHeader";

export default function AdminLayout() {
  const [collapsed, setCollapsed] =
    useState(() => {
      try {
        return (
          localStorage.getItem(
            "velora-admin-sidebar"
          ) === "collapsed"
        );
      } catch {
        return false;
      }
    });

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const { pathname } = useLocation();

  const drawerRef = useRef(null);

  function toggleSidebar() {
    setCollapsed((previous) => !previous);
  }

  function closeMobileSidebar() {
    setMobileOpen(false);
  }

  // Save desktop sidebar preference

  useEffect(() => {
    try {
      localStorage.setItem(
        "velora-admin-sidebar",
        collapsed ? "collapsed" : "expanded"
      );
    } catch {
      // Sidebar still works without storage.
    }
  }, [collapsed]);

  // Close mobile sidebar on route changes

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile sidebar on desktop resize

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1024px)"
    );

    function handleResize(event) {
      if (event.matches) {
        setMobileOpen(false);
      }
    }

    mediaQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, []);

  // Mobile drawer accessibility

  useEffect(() => {
    if (!mobileOpen) return;

    const previousFocus =
      document.activeElement;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    drawerRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        drawerRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex="0"]'
        ) || []
      );

      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      const active =
        document.activeElement;

      if (
        event.shiftKey &&
        (active === first ||
          active === drawerRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last ||
          active === drawerRef.current)
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-dvh
      bg-[#F5F6F4]">

      <div className="flex min-h-dvh">

        {/* Desktop sidebar */}

        <div className="sticky top-0
          hidden h-dvh shrink-0
          self-start lg:block">

          <AdminSidebar
            collapsed={collapsed}
            onToggle={toggleSidebar}
          />

        </div>

        {/* Main admin workspace */}

        <div
          inert={mobileOpen}
          className="flex min-w-0
            flex-1 flex-col"
        >

          <AdminHeader
            onToggleSidebar={toggleSidebar}
            onOpenMobile={() =>
              setMobileOpen(true)
            }
          />

          <main
            id="admin-content"
            className="min-w-0 flex-1
              p-4 sm:p-6 lg:p-8"
          >

            <div className="mx-auto
              w-full max-w-[1600px]">

              <Outlet />

            </div>

          </main>

          <footer className="border-t
            border-[#E2E7E2] bg-white
            px-6 py-4 text-center
            text-xs text-muted">

            © {new Date().getFullYear()} VELORA.
            Admin Management Platform.

          </footer>

        </div>

      </div>

      {/* Mobile navigation drawer */}

      {mobileOpen && (

        <div className="fixed inset-0
          z-[100] lg:hidden">

          {/* Background overlay */}

          <div
            aria-hidden="true"
            onClick={closeMobileSidebar}
            className="absolute inset-0
              bg-black/45"
          />

          {/* Mobile sidebar */}

          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            tabIndex={-1}
            className="admin-drawer-enter
              absolute inset-y-0 left-0
              w-[280px] max-w-[85vw]
              outline-none shadow-2xl"
          >

            <AdminSidebar
              mobile
              onClose={closeMobileSidebar}
            />

          </div>

        </div>

      )}

    </div>
  );
}
