import {
  Wallet,
  ShoppingBag,
  Package,
  TrendingUp,
  Download,
} from "lucide-react";

import toast from "react-hot-toast";

import useAnalytics from "../../hooks/useAnalytics";

import {
  getSalesAnalytics,
} from "../../services/analyticsApi";

import {
  AnalyticsHeader,
  AnalyticsState,
  StatCard,
  ChartPanel,
  RevenueChart,
  OrdersChart,
  BreakdownChart,
  CustomerGrowthChart,
  BestSellingTable,
  EmptyState,
  downloadCSV,
  money,
  number,
  buttonClass,
  panelClass,
} from "../../components/admin/AnalyticsUI";

function CategorySales({ categories = [] }) {
  return (
    <ChartPanel
      title="Sales by Category"
      description="Gross item sales grouped by current product category"
    >
      {!categories.length ? (
        <EmptyState message="No category sales available." />
      ) : (
        <div className="max-h-96 space-y-5 overflow-y-auto">
          {categories.map((category) => (
            <div key={category._id}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium">
                  {category.name}
                </span>

                <span className="text-gray-600">
                  {money(category.revenue)}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-[#E8EEE5]">
                <div
                  className="h-full rounded-full bg-[#1F483A]"
                  style={{
                    width: `${category.percentage}%`,
                  }}
                />
              </div>

              <div className="mt-1 flex justify-between text-xs text-gray-500">
                <span>
                  {category.unitsSold} units sold
                </span>

                <span>
                  {category.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </ChartPanel>
  );
}

function PaymentMethods({ payments = [] }) {
  return (
    <ChartPanel
      title="Payment Methods"
      description="Payment distribution for completed sales"
    >
      <BreakdownChart
        data={payments}
        nameKey="method"
        dataKey="count"
      />

      <div className="space-y-3 border-t pt-4">
        {payments.map((payment) => (
          <div
            key={payment.method}
            className="flex flex-wrap items-center justify-between gap-2 text-sm"
          >
            <span className="capitalize text-gray-600">
              {payment.method.replaceAll("-", " ")}
            </span>

            <span className="font-medium">
              {money(payment.revenue)}
            </span>
          </div>
        ))}
      </div>
    </ChartPanel>
  );
}

function RevenueBreakdown({ summary }) {
  const rows = [
    {
      label: "Gross Item Sales",
      value: summary.subtotal,
    },
    {
      label: "Delivery Charges",
      value: summary.deliveryCharges,
    },
    {
      label: "Discounts",
      value: -summary.discounts,
    },
  ];

  return (
    <section className={panelClass}>
      <h2 className="font-semibold text-[#1D392F]">
        Revenue Breakdown
      </h2>

      <div className="mt-5 space-y-4">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap justify-between gap-2 text-sm"
          >
            <span className="text-gray-600">
              {row.label}
            </span>

            <span className="font-medium">
              {money(row.value)}
            </span>
          </div>
        ))}

        <div className="flex flex-wrap justify-between gap-3 border-t pt-4 font-semibold text-[#1F483A]">
          <span>Total Revenue</span>

          <span>{money(summary.revenue)}</span>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-gray-500">
        Revenue includes paid and delivered orders.
        It is not net profit and does not deduct
        product costs or operating expenses.
      </p>
    </section>
  );
}

export default function AdminAnalytics() {
  const query = useAnalytics(getSalesAnalytics);

  const data = query.data;

  function exportReport() {
    if (!data || query.loading || query.error) {
      return;
    }

    const rows = [
      ["VELORA Sales Analytics Report"],

      ["Currency", "LKR"],

      ["Timezone", "Asia/Colombo"],

      ["Period", `${data.period.days} days`],

      ["Start", data.period.start],

      ["End", data.period.end],

      [],

      ["SALES SUMMARY"],

      ["Metric", "Value"],

      ["Revenue", data.summary.revenue],

      ["Gross Item Sales", data.summary.subtotal],

      [
        "Delivery Charges",
        data.summary.deliveryCharges,
      ],

      ["Discounts", data.summary.discounts],

      [
        "Completed Orders",
        data.summary.completedOrders,
      ],

      [
        "Products Sold",
        data.summary.productsSold,
      ],

      [
        "Average Order Value",
        data.summary.averageOrderValue,
      ],

      [],

      ["DAILY SALES"],

      ["Date", "Revenue", "Completed Sales"],

      ...data.revenueTrend.map((item) => [
        item.date,
        item.revenue,
        item.orders,
      ]),

      [],

      ["CATEGORY SALES"],

      [
        "Category",
        "Units Sold",
        "Gross Item Sales",
        "Percentage",
      ],

      ...data.categorySales.map((item) => [
        item.name,
        item.unitsSold,
        item.revenue,
        item.percentage,
      ]),

      [],

      ["BEST SELLING PRODUCTS"],

      [
        "Product",
        "SKU",
        "Units Sold",
        "Gross Item Sales",
      ],

      ...data.bestSellingProducts.map((item) => [
        item.name,
        item.sku,
        item.unitsSold,
        item.revenue,
      ]),

      [],

      ["PAYMENT METHODS"],

      ["Method", "Orders", "Revenue"],

      ...data.paymentBreakdown.map((item) => [
        item.method,
        item.count,
        item.revenue,
      ]),

      [],

      ["CUSTOMER GROWTH"],

      ["Date", "New Customers"],

      ...data.customerGrowth.map((item) => [
        item.date,
        item.customers,
      ]),

      [],

      ["ORDER STATUS"],

      ["Status", "Count"],

      ...data.orderBreakdown.map((item) => [
        item.status,
        item.count,
      ]),
    ];

    downloadCSV(
      `velora-sales-report-${data.period.days}-days.csv`,
      rows
    );

    toast.success("Sales report exported successfully.");
  }

  return (
    <div>
      <AnalyticsHeader
        title="Sales Analytics"
        description="Analyze revenue, sales trends and business performance."
        query={query}
      >
        <button
          type="button"
          disabled={
            query.loading ||
            !!query.error ||
            !data
          }
          onClick={exportReport}
          className={buttonClass}
        >
          <Download size={17} />
          Export Report
        </button>
      </AnalyticsHeader>

      <AnalyticsState query={query} />

      {!query.loading &&
        !query.error &&
        data && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <StatCard
                label="Total Revenue"
                value={money(data.summary.revenue)}
                change={data.summary.revenueChange}
                icon={Wallet}
              />

              <StatCard
                label="Completed Sales"
                value={number(data.summary.completedOrders)}
                change={data.summary.ordersChange}
                icon={ShoppingBag}
              />

              <StatCard
                label="Average Order Value"
                value={money(data.summary.averageOrderValue)}
                change={
                  data.summary.averageOrderValueChange
                }
                icon={TrendingUp}
              />

              <StatCard
                label="Products Sold"
                value={number(data.summary.productsSold)}
                change={data.summary.productsSoldChange}
                icon={Package}
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <ChartPanel
                title="Revenue Trend"
                description="Daily completed sales revenue"
              >
                <RevenueChart
                  data={data.revenueTrend}
                />
              </ChartPanel>

              <ChartPanel
                title="Completed Sales Trend"
                description="Paid and delivered orders by day"
              >
                <OrdersChart
                  data={data.revenueTrend}
                />
              </ChartPanel>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <CategorySales
                categories={data.categorySales}
              />

              <PaymentMethods
                payments={data.paymentBreakdown}
              />
            </div>

            <ChartPanel
              title="Best Selling Products"
              description="Top 10 products by completed units sold"
            >
              <BestSellingTable
                products={data.bestSellingProducts}
              />
            </ChartPanel>

            <div className="grid gap-6 xl:grid-cols-2">
              <ChartPanel
                title="Customer Growth"
                description="New customer registrations per day"
              >
                <CustomerGrowthChart
                  data={data.customerGrowth}
                />
              </ChartPanel>

              <ChartPanel
                title="Order Status Distribution"
                description="Current status of orders created in this period"
              >
                <BreakdownChart
                  data={data.orderBreakdown}
                  nameKey="status"
                />
              </ChartPanel>
            </div>

            <RevenueBreakdown
              summary={data.summary}
            />
          </div>
        )}
    </div>
  );
}