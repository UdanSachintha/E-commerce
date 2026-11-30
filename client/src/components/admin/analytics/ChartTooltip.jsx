
import formatCurrency from
  "../../../utils/formatCurrency";

const numberFormatter =
  new Intl.NumberFormat("en-LK");

export default function ChartTooltip({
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
