
export const adminNotifications = [
  {
    id: "notification-001",
    type: "order",
    title: "New order received",
    message:
      "Order #VL-1001 has been placed.",
    time: "5 minutes ago",
    read: false,
    path: "/admin/orders",
  },
  {
    id: "notification-002",
    type: "inventory",
    title: "Low stock alert",
    message:
      "Willow Lounge Chair has only 3 units left.",
    time: "25 minutes ago",
    read: false,
    path: "/admin/inventory",
  },
  {
    id: "notification-003",
    type: "customer",
    title: "New customer registered",
    message:
      "A new customer has joined VELORA.",
    time: "1 hour ago",
    read: false,
    path: "/admin/customers",
  },
  {
    id: "notification-004",
    type: "review",
    title: "New product review",
    message:
      "A customer reviewed Luna Fabric Sofa.",
    time: "2 hours ago",
    read: true,
    path: "/admin/reviews",
  },
];
