
export default function SectionHeading({
  subtitle,
  title,
  description,
  align = "center",
}) {
  return (
    <div
      className={`mb-10 md:mb-12 ${
        align === "center"
          ? "mx-auto max-w-2xl text-center"
          : "max-w-2xl text-left"
      }`}
    >
      {/* Small subtitle */}
      {subtitle && (
        <p className="mb-3 text-xs font-semibold
          uppercase tracking-[0.25em]
          text-primary md:text-sm">
          {subtitle}
        </p>
      )}

      {/* Main section heading */}
      <h2 className="font-serif text-3xl
        leading-tight text-heading
        md:text-4xl lg:text-5xl">
        {title}
      </h2>

      {/* Section description */}
      {description && (
        <p className="mt-4 text-sm
          leading-relaxed text-muted
          md:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
