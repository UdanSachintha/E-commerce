
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

import { categoryColors } from
  "../../../data/adminAnalyticsData";

import formatCurrency from
  "../../../utils/formatCurrency";

const compactFormatter =
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 2,
  });

export default function CategorySalesChart({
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

            {compactFormatter.format(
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
