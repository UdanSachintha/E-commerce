
export const dashboardPeriods = [
  {
    label: "Last 7 days",
    value: "7",
  },
  {
    label: "Last 30 days",
    value: "30",
  },
  {
    label: "Last 90 days",
    value: "90",
  },
];

export const dashboardData = {
  "7": {
    revenue: {
      value: 284500,
      growth: 8.2,
    },

    orders: {
      value: 48,
      growth: 5.4,
    },

    customers: {
      value: 326,
      growth: 6.2,
    },

    completedOrders: 40,
  },

  "30": {
    revenue: {
      value: 1248500,
      growth: 12.5,
    },

    orders: {
      value: 248,
      growth: 8.2,
    },

    customers: {
      value: 1024,
      growth: 15.3,
    },

    completedOrders: 216,
  },

  "90": {
    revenue: {
      value: 3842500,
      growth: 18.4,
    },

    orders: {
      value: 742,
      growth: 15.2,
    },

    customers: {
      value: 1826,
      growth: 22.5,
    },

    completedOrders: 658,
  },
};

export const currentStoreData = {
  totalProducts: 128,
  pendingOrders: 18,
  lowStockProducts: 8,
  outOfStockProducts: 3,
};
