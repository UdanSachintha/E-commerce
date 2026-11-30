import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

const compactFormatter =
  new Intl.NumberFormat("en-LK", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

export default function RevenueChart({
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