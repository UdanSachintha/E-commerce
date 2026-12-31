import { CalendarDays, ChevronDown } from "lucide-react";
import { dashboardPeriods } from "../../features/admin/data/adminDashboardData";

export default function DashboardPeriodFilter({
  value,
  onChange,
}) {
  return (
    <div className="relative
      inline-flex items-center">

      <CalendarDays
        size={17}
        className="pointer-events-none
          absolute left-3 text-muted"
      />

      <select
        aria-label="Dashboard reporting period"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full cursor-pointer
          appearance-none rounded-lg
          border border-[#E2E7E2]
          bg-white py-3 pl-10 pr-10
          text-sm font-medium
          text-heading outline-none
          transition-colors
          hover:border-primary/40
          focus:border-primary"
      >

        {dashboardPeriods.map((period) => (
          <option
            key={period.value}
            value={period.value}
          >
            {period.label}
          </option>
        ))}

      </select>

      <ChevronDown
        size={16}
        className="pointer-events-none
          absolute right-3 text-muted"
      />

    </div>
  );
}
