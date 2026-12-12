import {
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  PackageOpen,
  Minus,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export const COLORS = [
  "#1F483A",
  "#6C927C",
  "#A7BCA9",
  "#D6C7A8",
  "#D69E28",
  "#C65C54",
];

export const panelClass =
  "min-w-0 rounded-xl border border-[#E2E7E2] bg-white p-5";

export const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F483A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#17392E] disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E7E2] bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-50";

export function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

export function number(value) {
  return Number(value || 0).toLocaleString("en-LK");
}

export function shortDate(value) {
  if (!value) return "";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(value));
}

export function compactMoney(value) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function AnalyticsHeader({
  title,
  description,
  query,
  children,
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#1D392F] md:text-3xl">
          {title}
        </h1>

        <p className="mt-1 text-sm text-[#737D76]">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Reporting period"
          value={query.period}
          onChange={(event) =>
            query.setPeriod(Number(event.target.value))
          }
          className="rounded-lg border border-[#E2E7E2] bg-white px-3 py-2.5 text-sm outline-none"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
          <option value={365}>Last 365 days</option>
        </select>

        <button
          type="button"
          aria-label="Refresh analytics"
          onClick={query.refresh}
          disabled={query.loading}
          className={secondaryButton}
        >
          <RefreshCw
            size={17}
            className={
              query.loading ? "animate-spin" : ""
            }
          />
        </button>

        {children}
      </div>
    </header>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  change,
  description,
}) {
  const positive = change > 0;
  const negative = change < 0;

  return (
    <div className={panelClass}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#737D76]">
          {label}
        </p>

        {Icon && (
          <div className="rounded-lg bg-[#E8EEE5] p-2.5 text-[#1F483A]">
            <Icon size={20} />
          </div>
        )}
      </div>

      <p className="mt-4 break-words text-xl font-semibold text-[#1D392F] xl:text-2xl">
        {value}
      </p>

      {change !== undefined && (
        <div className="mt-3 flex flex-wrap items-center gap-1 text-xs">
          {change === null ? (
            <span className="text-gray-500">
              No previous-period baseline
            </span>
          ) : (
            <>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  positive
                    ? "text-green-700"
                    : negative
                      ? "text-red-600"
                      : "text-gray-500"
                }`}
              >
                {positive ? (
                  <ArrowUpRight size={15} />
                ) : negative ? (
                  <ArrowDownRight size={15} />
                ) : (
                  <Minus size={15} />
                )}

                {Math.abs(change)}%
              </span>

              <span className="text-gray-500">
                vs previous period
              </span>
            </>
          )}
        </div>
      )}

      {description && (
        <p className="mt-2 text-xs text-gray-500">
          {description}
        </p>
      )}
    </div>
  );
}

export function AnalyticsState({ query }) {
  if (query.loading) {
    return (
      <div
        role="status"
        className="flex min-h-80 items-center justify-center gap-3 rounded-xl border bg-white"
      >
        <LoaderCircle
          size={25}
          className="animate-spin text-[#1F483A]"
        />

        <span>Loading live statistics...</span>
      </div>
    );
  }

  if (query.error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-10 text-center"
      >
        <AlertCircle
          size={30}
          className="mx-auto text-red-600"
        />

        <p className="my-4 text-red-700">
          {query.error}
        </p>

        <button
          onClick={query.refresh}
          className={buttonClass}
        >
          Try Again
        </button>
      </div>
    );
  }

  return null;
}

export function EmptyState({
  message = "No data available.",
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
      <PackageOpen
        size={32}
        className="text-gray-400"
      />

      <p className="text-sm text-gray-500">
        {message}
      </p>
    </div>
  );
}

export function ChartPanel({
  title,
  description,
  children,
}) {
  return (
    <section className={panelClass}>
      <h2 className="font-semibold text-[#1D392F]">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-xs text-gray-500">
          {description}
        </p>
      )}

      <div className="mt-5">
        {children}
      </div>
    </section>
  );
}

export function RevenueChart({ data = [] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient
              id="revenueGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor="#1F483A"
                stopOpacity={0.25}
              />

              <stop
                offset="95%"
                stopColor="#1F483A"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E2E7E2"
          />

          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tick={{ fontSize: 11 }}
            minTickGap={25}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tickFormatter={compactMoney}
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            domain={[0, "auto"]}
          />

          <Tooltip
            labelFormatter={shortDate}
            formatter={(value) => [
              money(value),
              "Revenue",
            ]}
          />

          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#1F483A"
            strokeWidth={2}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrdersChart({ data = [] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tick={{ fontSize: 11 }}
            minTickGap={25}
          />

          <YAxis allowDecimals={false} />

          <Tooltip labelFormatter={shortDate} />

          <Bar
            dataKey="orders"
            name="Completed sales"
            fill="#1F483A"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BreakdownChart({
  data = [],
  nameKey = "name",
  dataKey = "count",
}) {
  const chartData = data.filter(
    (item) => item[dataKey] > 0
  );

  if (!chartData.length) {
    return (
      <EmptyState message="No records in this period." />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey={dataKey}
            nameKey={nameKey}
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
          >
            {chartData.map((item, index) => (
              <Cell
                key={`${item[nameKey]}-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip />

          <Legend
            wrapperStyle={{
              fontSize: 12,
              textTransform: "capitalize",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CustomerGrowthChart({
  data = [],
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tick={{ fontSize: 11 }}
            minTickGap={25}
          />

          <YAxis allowDecimals={false} />

          <Tooltip labelFormatter={shortDate} />

          <Bar
            dataKey="customers"
            name="New customers"
            fill="#6C927C"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BestSellingTable({
  products = [],
}) {
  if (!products.length) {
    return (
      <EmptyState message="No completed product sales yet." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="bg-[#F5F6F4] text-xs text-gray-500">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">Units Sold</th>
            <th className="p-3">Item Sales</th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {products.map((product) => (
            <tr key={product._id}>
              <td className="p-3">
                <div className="flex items-center gap-3">
                  {product.image && (
                    <img
                      src={product.image}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  )}

                  <div>
                    <p className="font-medium">
                      {product.name}
                    </p>

                    <p className="text-xs text-gray-500">
                      {product.sku}
                    </p>
                  </div>
                </div>
              </td>

              <td className="p-3">
                {number(product.unitsSold)}
              </td>

              <td className="p-3 font-medium">
                {money(product.revenue)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function csvCell(value) {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

export function downloadCSV(filename, rows) {
  const csv = rows
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}