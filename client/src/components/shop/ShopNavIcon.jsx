import { NavLink } from "react-router-dom";

export default function ShopNavIcon({
  icon: Icon,
  label,
  to,
  count,
}) {
  return (
    <NavLink
      to={to}
      aria-label={
        count !== undefined
          ? `${label}, ${count} items`
          : label
      }
      className={({ isActive }) =>
        `group flex shrink-0 flex-col
        items-center justify-center gap-1
        rounded-lg px-2 py-2
        transition-colors
        ${
          isActive
            ? "bg-soft-green text-primary"
            : "text-heading hover:text-primary"
        }`
      }
    >
      <div className="relative">

        <Icon
          size={24}
          strokeWidth={1.6}
          aria-hidden="true"
          className="transition-transform
            group-hover:-translate-y-0.5"
        />

        {count !== undefined && (
          <span
            className="absolute -right-2.5
              -top-2 flex h-5 min-w-5
              items-center justify-center
              rounded-full bg-primary
              px-1 text-[10px] font-medium
              text-white"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}

      </div>

      <span className="hidden text-[11px] lg:block">
        {label}
      </span>

    </NavLink>
  );
}