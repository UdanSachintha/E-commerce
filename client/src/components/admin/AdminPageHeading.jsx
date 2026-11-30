
export default function AdminPageHeading({
  eyebrow = "Administration",
  title,
  description,
  action,
}) {
  return (
    <div className="mb-8 flex flex-col
      gap-4 sm:flex-row
      sm:items-end sm:justify-between">

      <div className="min-w-0">

        <p className="mb-2 text-[11px]
          font-semibold uppercase
          tracking-[0.18em] text-primary">

          {eyebrow}

        </p>

        <h1 className="text-2xl
          font-semibold tracking-tight
          text-heading sm:text-3xl
          lg:text-4xl">

          {title}

        </h1>

        {description && (

          <p className="mt-3 max-w-2xl
            text-sm leading-6 text-muted">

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
  );
}
