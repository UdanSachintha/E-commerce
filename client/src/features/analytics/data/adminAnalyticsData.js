
export const analyticsData = {
  "7": {
    performance: [
      { label: "Day 1", revenue: 32000, orders: 5 },
      { label: "Day 2", revenue: 42500, orders: 7 },
      { label: "Day 3", revenue: 28000, orders: 4 },
      { label: "Day 4", revenue: 51000, orders: 9 },
      { label: "Day 5", revenue: 38000, orders: 6 },
      { label: "Day 6", revenue: 45000, orders: 8 },
      { label: "Day 7", revenue: 48000, orders: 9 },
    ],

    categories: [
      { name: "Living Room", value: 113800 },
      { name: "Bedroom", value: 71125 },
      { name: "Dining Room", value: 51210 },
      { name: "Office", value: 28450 },
      { name: "Decor", value: 19915 },
    ],

    orderStatus: [
      { name: "Pending", value: 4 },
      { name: "Shipping", value: 3 },
      { name: "Completed", value: 40 },
      { name: "Cancelled", value: 1 },
    ],
  },

  "30": {
    performance: [
      { label: "Days 1–5", revenue: 145000, orders: 28 },
      { label: "Days 6–10", revenue: 195000, orders: 36 },
      { label: "Days 11–15", revenue: 172500, orders: 32 },
      { label: "Days 16–20", revenue: 230000, orders: 46 },
      { label: "Days 21–25", revenue: 218000, orders: 48 },
      { label: "Days 26–30", revenue: 288000, orders: 58 },
    ],

    categories: [
      { name: "Living Room", value: 499400 },
      { name: "Bedroom", value: 312125 },
      { name: "Dining Room", value: 224730 },
      { name: "Office", value: 124850 },
      { name: "Decor", value: 87395 },
    ],

    orderStatus: [
      { name: "Pending", value: 18 },
      { name: "Shipping", value: 10 },
      { name: "Completed", value: 216 },
      { name: "Cancelled", value: 4 },
    ],
  },

  "90": {
    performance: [
      { label: "Days 1–15", revenue: 485000, orders: 90 },
      { label: "Days 16–30", revenue: 540000, orders: 105 },
      { label: "Days 31–45", revenue: 615000, orders: 120 },
      { label: "Days 46–60", revenue: 685000, orders: 130 },
      { label: "Days 61–75", revenue: 720000, orders: 142 },
      { label: "Days 76–90", revenue: 797500, orders: 155 },
    ],

    categories: [
      { name: "Living Room", value: 1537000 },
      { name: "Bedroom", value: 960625 },
      { name: "Dining Room", value: 691650 },
      { name: "Office", value: 384250 },
      { name: "Decor", value: 268975 },
    ],

    orderStatus: [
      { name: "Pending", value: 18 },
      { name: "Shipping", value: 48 },
      { name: "Completed", value: 658 },
      { name: "Cancelled", value: 18 },
    ],
  },
};

export const categoryColors = [
  "#1F483A",
  "#547E6B",
  "#8CA895",
  "#C4CBB3",
  "#D9C4A5",
];

export const orderStatusColors = {
  Pending: "#D6A74C",
  Shipping: "#7896B4",
  Completed: "#1F483A",
  Cancelled: "#CC7777",
};
