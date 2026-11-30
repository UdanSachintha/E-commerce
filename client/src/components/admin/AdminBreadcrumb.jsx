import {
  ChevronRight,
  House,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import { adminNavigation } from
  "../../data/adminNavigation";

const navigationItems =
  adminNavigation.flatMap(
    (group) => group.items
  );

export default function AdminBreadcrumb() {
  const { pathname } = useLocation();

  const currentPath =
    pathname.replace(/\/+$/, "") || "/";

  const currentItem = navigationItems
    .filter(
      (item) =>
        currentPath === item.path ||
        currentPath.startsWith(
          `${item.path}/`
        )
    )
    .sort(
      (first, second) =>
        second.path.length - first.path.length
    )[0];

  const isDashboard =
    currentPath === "/admin";

  return (
    <nav
      aria-label="Breadcrumb"
      className="min-w-0"
    >
      <ol className="flex items-center
        gap-2 text-sm">
        <li>
          {isDashboard ? (
            <span
              aria-current="page"
              className="flex items-center
                gap-2 font-semibold
                text-heading"
            >
              <House
                size={16}
                aria-hidden="true"
              />
              Dashboard
            </span>
          ) : (
            <Link
              to="/admin"
              className="flex items-center
                gap-2 text-muted
                transition-colors
                hover:text-primary"
            >
              <House
                size={16}
                aria-hidden="true"
              />
              Dashboard
            </Link>
          )}
        </li>

        {!isDashboard && currentItem && (
          <li className="flex min-w-0
            items-center gap-2">
            <ChevronRight
              size={14}
              aria-hidden="true"
              className="shrink-0 text-muted"
            />
            <span
              aria-current="page"
              className="truncate
                font-semibold text-heading"
            >
              {currentItem.label}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
