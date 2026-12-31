import formatCurrency from "../../../shared/utils/formatCurrency";
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell, BarChart, Bar, LabelList } from "recharts";
import { categoryColors, orderStatusColors, analyticsData } from "../data/adminAnalyticsData";

function ChartCard({
  title,
  description,
  action,
  children,
  className = "",
}) {
  return (
    <section
      className={`min-w-0 rounded-2xl
        border border-[#E2E7E2]
        bg-white p-5 sm:p-6
        ${className}`}
    >
      <div className="mb-6 flex
        flex-wrap items-start
        justify-between gap-4">

        <div className="min-w-0">
          <h3 className="text-lg
            font-semibold text-heading">
            {title}
          </h3>

          {description && (
            <p className="mt-1.5
              text-xs leading-5
              text-muted sm:text-sm">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="shrink-0">
            {action}
          </div>
        )}

      </div>

      {children}

    </section>
  );
}

const numberFormatter =
  new Intl.NumberFormat("en-LK");
function ChartTooltip({
  active,
  payload,
  label,
  currency = false,
  currencyDataKeys = [],
}) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="min-w-[170px]
      rounded-xl border
      border-[#E2E7E2]
      bg-white p-4 shadow-lg">

      {label !== undefined && (
        <p className="mb-3 text-xs
          font-semibold text-heading">
          {label}
        </p>
      )}

      <div className="space-y-2">

        {payload.map((item, index) => (
          <div
            key={`${item.dataKey}-${index}`}
            className="flex items-center
              justify-between gap-4"
          >
            <div className="flex
              items-center gap-2">

              <span
                className="h-2.5 w-2.5
                  rounded-full"
                style={{
                  backgroundColor:
                    item.color ||
                    item.payload?.fill ||
                    "#1F483A",
                }}
              />

              <span className="text-xs
                text-muted">
                {item.name}
              </span>

            </div>

            <span className="text-xs
              font-semibold text-heading">

              {currency ||
              currencyDataKeys.includes(item.dataKey)
                ? formatCurrency(item.value)
                : numberFormatter.format(
                    item.value
                  )}

            </span>

          </div>
        ))}

      </div>

    </div>
  );
}

const compactFormatter =
  new Intl.NumberFormat("en-LK", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
function RevenueChart({
  data = [],
}) {
  return (
    <ChartCard
      title="Revenue and Order Trends"
      description="Revenue and orders over the selected period."
    >
      <div className="h-[320px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{
              top: 10,
              right: 5,
              left: 5,
              bottom: 5,
            }}
          >
            <defs>
              <linearGradient
                id="revenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#547E6B"
                  stopOpacity={0.3}
                />
                <stop
                  offset="100%"
                  stopColor="#547E6B"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#E2E7E2"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 10,
                fill: "#737D76",
              }}
              tickMargin={10}
            />

            <YAxis
              yAxisId="revenue"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: "#737D76",
              }}
              tickFormatter={(value) =>
                `Rs. ${compactFormatter.format(value)}`
              }
              width={70}
            />

            <YAxis
              yAxisId="orders"
              orientation="right"
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tick={{
                fontSize: 11,
                fill: "#737D76",
              }}
              width={35}
            />

            <Tooltip
              content={
                <ChartTooltip
                  currencyDataKeys={["revenue"]}
                />
              }
            />

            <Area
              yAxisId="revenue"
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#1F483A"
              strokeWidth={2.5}
              fill="url(#revenueGradient)"
              activeDot={{
                r: 5,
                fill: "#1F483A",
              }}
            />

            <Line
              yAxisId="orders"
              type="monotone"
              dataKey="orders"
              name="Orders"
              stroke="#D6A74C"
              strokeWidth={2}
              dot={{
                r: 3,
                fill: "#D6A74C",
                strokeWidth: 0,
              }}
              activeDot={{
                r: 5,
                fill: "#D6A74C",
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

const categoryCompactFormatter =
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 2,
  });
function CategorySalesChart({
  data = [],
}) {
  const totalRevenue = data.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <ChartCard
      title="Sales by Category"
      description="Revenue distribution by category."
    >

      <div className="relative
        h-[250px] w-full min-w-0">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <PieChart>

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="85%"
              paddingAngle={3}
              stroke="none"
              animationDuration={500}
            >

              {data.map((item, index) => (
                <Cell
                  key={item.name}
                  fill={
                    categoryColors[
                      index % categoryColors.length
                    ]
                  }
                />
              ))}

            </Pie>

            <Tooltip
              content={
                <ChartTooltip currency />
              }
            />

          </PieChart>

        </ResponsiveContainer>

        {/* Donut chart centre */}

        <div className="pointer-events-none
          absolute inset-0 flex
          flex-col items-center
          justify-center">

          <span className="text-xs
            text-muted">
            Total Revenue
          </span>

          <span className="mt-1 text-2xl
            font-bold text-heading">

            {categoryCompactFormatter.format(
              totalRevenue
            )}

          </span>

          <span className="text-xs
            text-muted">
            LKR
          </span>

        </div>

      </div>

      {/* Category legend */}

      <div className="mt-4 space-y-4">

        {data.map((item, index) => {
          const percentage =
            totalRevenue > 0
              ? (
                  (item.value /
                    totalRevenue) *
                  100
                ).toFixed(1)
              : "0.0";

          return (
            <div
              key={item.name}
              className="flex items-center
                justify-between gap-3"
            >

              <div className="flex min-w-0
                items-center gap-2.5">

                <span
                  className="h-3 w-3
                    shrink-0 rounded-sm"
                  style={{
                    backgroundColor:
                      categoryColors[
                        index %
                          categoryColors.length
                      ],
                  }}
                />

                <div className="min-w-0">

                  <p className="text-xs
                    font-medium text-heading">
                    {item.name}
                  </p>

                  <p className="mt-0.5
                    text-[11px] text-muted">
                    {formatCurrency(item.value)}
                  </p>

                </div>

              </div>

              <span className="shrink-0
                text-xs font-semibold
                text-heading">

                {percentage}%

              </span>

            </div>
          );
        })}

      </div>

    </ChartCard>
  );
}

function OrderStatusChart({
  data = [],
}) {
  const totalOrders = data.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <ChartCard
      title="Order Status Overview"
      description="Orders grouped by current status."
    >

      <div className="h-[300px]
        w-full min-w-0">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={data}
            margin={{
              top: 25,
              right: 5,
              left: -20,
              bottom: 10,
            }}
          >

            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#E2E7E2"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 10,
                fill: "#737D76",
              }}
              tickMargin={10}
              interval={0}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tick={{
                fontSize: 11,
                fill: "#737D76",
              }}
              domain={[0, "auto"]}
            />

            <Tooltip
              cursor={{
                fill: "#F5F6F4",
              }}
              content={<ChartTooltip />}
            />

            <Bar
              dataKey="value"
              name="Orders"
              radius={[6, 6, 0, 0]}
              maxBarSize={50}
              animationDuration={500}
            >

              {data.map((item) => (
                <Cell
                  key={item.name}
                  fill={
                    orderStatusColors[item.name] ||
                    "#547E6B"
                  }
                />
              ))}

              <LabelList
                dataKey="value"
                position="top"
                fill="#17382E"
                fontSize={11}
              />

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

      <div className="mt-4 space-y-3
        border-t border-[#E2E7E2]
        pt-5">

        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center
              justify-between"
          >

            <div className="flex
              items-center gap-2">

              <span
                className="h-2.5 w-2.5
                  rounded-full"
                style={{
                  backgroundColor:
                    orderStatusColors[item.name] ||
                    "#547E6B",
                }}
              />

              <span className="text-xs
                text-muted">
                {item.name}
              </span>

            </div>

            <span className="text-sm
              font-semibold text-heading">

              {item.value}

            </span>

          </div>
        ))}

        <div className="flex items-center
          justify-between border-t
          border-[#E2E7E2] pt-4">

          <span className="text-sm
            font-medium text-heading">
            Total Orders
          </span>

          <span className="text-xl
            font-bold text-heading">

            {totalOrders}

          </span>

        </div>

      </div>

    </ChartCard>
  );
}

export default function AnalyticsOverview({
  period = "30",
}) {
  const selectedData =
    analyticsData[period] ||
    analyticsData["30"];

  return (
    <div className="min-w-0 space-y-5">

      {/* Revenue and order trends */}

      <RevenueChart
        data={selectedData.performance}
      />

      {/* Category and order analytics */}

      <div className="grid min-w-0
        grid-cols-1 gap-5
        xl:grid-cols-2">

        <CategorySalesChart
          data={selectedData.categories}
        />

        <OrderStatusChart
          data={selectedData.orderStatus}
        />

      </div>

    </div>
  );
}
