
import { Link } from "react-router-dom";

import {
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { adminNavigation } from
  "../../data/adminNavigation";

import AdminSidebarItem from
  "./AdminSidebarItem";

import AdminSidebarProfile from
  "./AdminSidebarProfile";

export default function AdminSidebar({
  collapsed = false,
  mobile = false,
  onClose,
  onToggle,
}) {
  const isCollapsed = !mobile && collapsed;

  return (
    <aside
      aria-label="Admin sidebar"
      className={`flex h-full min-h-0
        shrink-0 flex-col
        bg-[#193B30] text-white
        transition-[width] duration-300
        ${
          mobile
            ? "w-full"
            : isCollapsed
              ? "w-20"
              : "w-[270px]"
        }`}
    >

      {/* Sidebar branding */}

      <div
        className={`flex min-h-[88px]
          shrink-0 items-center
          border-b border-white/10
          ${
            isCollapsed
              ? "justify-center px-2"
              : "justify-between px-5"
          }`}
      >

        <Link
          to="/admin"
          onClick={onClose}
          aria-label="VELORA admin dashboard"
          className="min-w-0"
        >

          {isCollapsed ? (

            <div className="flex h-11 w-11
              items-center justify-center
              rounded-xl border
              border-white/20 font-serif
              text-2xl text-white">
              V
            </div>

          ) : (

            <div>

              <p className="font-serif
                text-2xl font-semibold
                tracking-[0.18em]">

                VELORA

              </p>

              <p className="mt-1 text-[9px]
                uppercase tracking-[0.2em]
                text-[#AEC5B7]">

                Admin Management

              </p>

            </div>

          )}

        </Link>

        {mobile ? (

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2
              text-white/70
              hover:bg-white/10
              hover:text-white"
          >
            <X size={21} />
          </button>

        ) : !isCollapsed && (

          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            className="rounded-lg p-2
              text-white/70
              hover:bg-white/10
              hover:text-white"
          >
            <PanelLeftClose size={19} />
          </button>

        )}

      </div>

      {/* Expand button */}

      {isCollapsed && (
        <div className="flex
          justify-center px-3 pt-4">

          <button
            type="button"
            onClick={onToggle}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="rounded-lg p-3
              text-[#C4D6CB]
              hover:bg-white/10
              hover:text-white"
          >
            <PanelLeftOpen size={20} />
          </button>

        </div>
      )}

      {/* Navigation groups */}

      <nav
        aria-label="Admin navigation"
        className="admin-sidebar-scroll
          min-h-0 flex-1
          overflow-y-auto
          overflow-x-hidden
          px-3 py-5"
      >

        {adminNavigation.map(
          (group, index) => (

            <div
              key={group.title}
              className={
                index > 0 ? "mt-6" : ""
              }
            >

              {!isCollapsed ? (

                <p className="mb-2 px-3
                  text-[10px] font-semibold
                  uppercase tracking-[0.16em]
                  text-[#9CB5A6]">

                  {group.title}

                </p>

              ) : index > 0 ? (

                <div className="mx-3 mb-3
                  border-t border-white/10"
                />

              ) : null}

              <div className="space-y-1">

                {group.items.map((item) => (

                  <AdminSidebarItem
                    key={item.path}
                    item={item}
                    collapsed={isCollapsed}
                    onNavigate={onClose}
                  />

                ))}

              </div>

            </div>

          )
        )}

      </nav>

      {/* Sidebar footer */}

      <AdminSidebarProfile
        collapsed={isCollapsed}
      />

    </aside>
  );
}
