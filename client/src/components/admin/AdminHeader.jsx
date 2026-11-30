
import {
  useCallback,
  useState,
} from "react";

import { useLocation } from "react-router-dom";

import {
  Menu,
  PanelLeft,
} from "lucide-react";

import AdminBreadcrumb from
  "./AdminBreadcrumb";

import AdminSearch from
  "./AdminSearch";

import AdminNotifications from
  "./AdminNotifications";

import AdminProfileMenu from
  "./AdminProfileMenu";

export default function AdminHeader({
  onToggleSidebar,
  onOpenMobile,
}) {
  const location = useLocation();

  const [panelState, setPanelState] =
    useState({
      panel: null,
      locationKey: location.key,
    });

  const activePanel =
    panelState.locationKey === location.key
      ? panelState.panel
      : null;

  const openSearch = useCallback(() => {
    setPanelState({
      panel: "search",
      locationKey: location.key,
    });
  }, [location.key]);

  const openNotifications = useCallback(() => {
    setPanelState({
      panel: "notifications",
      locationKey: location.key,
    });
  }, [location.key]);

  const openProfile = useCallback(() => {
    setPanelState({
      panel: "profile",
      locationKey: location.key,
    });
  }, [location.key]);

  const closePanel = useCallback(() => {
    setPanelState({
      panel: null,
      locationKey: location.key,
    });
  }, [location.key]);

  return (
    <header className="sticky top-0 z-30
      flex min-h-[72px] items-center
      justify-between gap-2
      border-b border-[#E2E7E2]
      bg-white px-3
      sm:gap-4 sm:px-6 lg:px-8">

      {/* Left section */}

      <div className="flex min-w-0
        flex-1 items-center gap-2
        sm:gap-4">

        {/* Mobile sidebar toggle */}

        <button
          type="button"
          onClick={() => {
            closePanel();
            onOpenMobile();
          }}
          aria-label="Open admin navigation"
          className="shrink-0 rounded-lg
            p-2 text-heading
            transition-colors
            hover:bg-soft-green lg:hidden"
        >

          <Menu size={23} />

        </button>

        {/* Desktop sidebar toggle */}

        <button
          type="button"
          onClick={() => {
            closePanel();
            onToggleSidebar();
          }}
          aria-label="Toggle admin sidebar"
          className="hidden shrink-0
            rounded-lg p-2.5
            text-heading
            transition-colors
            hover:bg-soft-green lg:block"
        >

          <PanelLeft size={21} />

        </button>

        <div className="hidden h-7
          w-px shrink-0 bg-[#E2E7E2]
          sm:block"
        />

        {/* Dynamic breadcrumbs */}

        <AdminBreadcrumb />

      </div>

      {/* Right section */}

      <div className="flex shrink-0
        items-center gap-1 sm:gap-3">

        <AdminSearch
          open={activePanel === "search"}
          onOpen={openSearch}
          onClose={closePanel}
        />

        <AdminNotifications
          open={activePanel === "notifications"}
          onOpen={openNotifications}
          onClose={closePanel}
        />

        <div className="hidden h-9
          w-px bg-[#E2E7E2] sm:block"
        />

        <AdminProfileMenu
          open={activePanel === "profile"}
          onOpen={openProfile}
          onClose={closePanel}
        />

      </div>

    </header>
  );
}
