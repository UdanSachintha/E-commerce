import {
  httpError,
} from "../../admin/utils/managementUtils.js";

export const REPORT_TIMEZONE = "Asia/Colombo";

export const REPORT_PERIODS = [7, 30, 90, 365];

const DAY_MS = 24 * 60 * 60 * 1000;
const SRI_LANKA_OFFSET = 330 * 60 * 1000;

export function getReportPeriod(value = "30") {
  if (
    typeof value !== "string" ||
    !REPORT_PERIODS.includes(Number(value))
  ) {
    throw httpError(
      400,
      "Period must be 7, 30, 90 or 365 days."
    );
  }

  const days = Number(value);
  const now = new Date();

  const localDate = new Date(
    now.getTime() + SRI_LANKA_OFFSET
  );

  localDate.setUTCHours(0, 0, 0, 0);

  const todayStart =
    localDate.getTime() - SRI_LANKA_OFFSET;

  const start = new Date(
    todayStart - (days - 1) * DAY_MS
  );

  const end = now;

  const previousStart = new Date(
    start.getTime() - days * DAY_MS
  );

  const previousEnd = new Date(
    end.getTime() - days * DAY_MS
  );

  return {
    days,
    start,
    end,
    previousStart,
    previousEnd,
  };
}

export function dateFilter(start, end) {
  return {
    $gte: start,
    $lt: end,
  };
}

export function completedSalesFilter(start, end) {
  return {
    status: "delivered",
    paymentStatus: "paid",
    deliveredAt: dateFilter(start, end),
  };
}

export function percentageChange(current, previous) {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number(
    (
      ((current - previous) / previous) * 100
    ).toFixed(1)
  );
}

export function roundMoney(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

export function fillDailyTrend(rows, period) {
  const map = new Map(
    rows.map((row) => [row._id, row])
  );

  return Array.from(
    { length: period.days },
    (_, index) => {
      const date = new Date(
        period.start.getTime() +
          index * DAY_MS +
          SRI_LANKA_OFFSET
      )
        .toISOString()
        .slice(0, 10);

      const row = map.get(date);

      return {
        date,
        revenue: roundMoney(row?.revenue),
        orders: row?.orders || 0,
      };
    }
  );
}