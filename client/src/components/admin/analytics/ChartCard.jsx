
export default function ChartCard({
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
