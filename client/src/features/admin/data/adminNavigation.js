
import {
  LayoutDashboard,
  Package,
  Layers,
  Warehouse,
  ShoppingBag,
  Users,
  Star,
  Bell,
  ChartNoAxesCombined,
  Settings,
  UserRound,
} from "lucide-react";

export const adminNavigation = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },

  {
    title: "Management",
    items: [
      {
        label: "Products",
        path: "/admin/products",
        icon: Package,
      },
      {
        label: "Categories",
        path: "/admin/categories",
        icon: Layers,
      },
      {
        label: "Inventory",
        path: "/admin/inventory",
        icon: Warehouse,
      },
      {
        label: "Orders",
        path: "/admin/orders",
        icon: ShoppingBag,
      },
      {
        label: "Customers",
        path: "/admin/customers",
        icon: Users,
      },
      {
        label: "Reviews",
        path: "/admin/reviews",
        icon: Star,
      },
      {
        label: "Notifications",
        path: "/admin/notifications",
        icon: Bell,
      },
    ],
  },

  {
    title: "Insights",
    items: [
      {
        label: "Analytics",
        path: "/admin/analytics",
        icon: ChartNoAxesCombined,
      },
    ],
  },

  {
  title: "Preferences",
  items: [
    {
      label: "My Profile",
      path: "/admin/profile",
      icon: UserRound,
    },
    {
      label: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ],
},
];


export const adminSearchKeywords = {
  "/admin":
    "overview home dashboard statistics",

  "/admin/products":
    "furniture catalogue items add edit products",

  "/admin/categories":
    "groups collections subcategories",

  "/admin/inventory":
    "stock availability quantity warehouse",

  "/admin/orders":
    "purchases delivery shipping fulfilment",

  "/admin/customers":
    "users accounts buyers",

  "/admin/reviews":
    "ratings feedback comments",

  "/admin/notifications":
    "alerts updates unread messages",

  "/admin/analytics":
    "sales revenue reports charts performance",

  "/admin/profile":
  "my profile administrator personal information identity account email",

  "/admin/settings":
    "store business preferences configuration settings",
};
