
import { NavLink } from "react-router-dom";

export default function AdminSidebarItem({
  item,
  collapsed = false,
  onNavigate,
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-label={item.label}
      className={({ isActive }) =>
        `group relative flex min-h-11
        items-center gap-3 rounded-lg
        px-3 py-2.5 text-sm font-medium
        transition-colors duration-200
        ${
          collapsed
            ? "justify-center"
            : "justify-start"
        }
        ${
          isActive
            ? "bg-white/15 text-white"
            : "text-[#C4D6CB] hover:bg-white/10 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute left-0
                h-6 w-[3px] rounded-r-full
                bg-[#A8C8B3]"
            />
          )}

          <Icon
            size={20}
            strokeWidth={1.8}
            className="shrink-0"
            aria-hidden="true"
          />

          {!collapsed && (
            <span className="truncate">
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}
