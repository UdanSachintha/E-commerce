
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

import { orderStatusColors } from
  "../../../data/adminAnalyticsData";

export default function OrderStatusChart({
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
