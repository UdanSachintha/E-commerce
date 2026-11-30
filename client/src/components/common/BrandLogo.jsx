import { Link } from "react-router-dom";

export default function BrandLogo({
  variant = "dark",
  to = "/",
}) {
  const isLight = variant === "light";

  return (
    <Link
      to={to}
      aria-label="Velora home"
      className={`group inline-flex shrink-0
        items-center gap-2 sm:gap-3
        ${
          isLight
            ? "text-white"
            : "text-primary"
        }`}
    >
      {/* Brand symbol */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-10 w-10 sm:h-12 sm:w-12
          transition-transform duration-500
          motion-safe:group-hover:scale-105"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.6"
        />

        <path
          d="M16 16L32 48L48 16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="round"
        />

        <path
          d="M24 16V8M40 48V56"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      {/* Brand name */}
      <div className="flex flex-col">

        <span
          className="font-serif text-[22px]
            font-semibold leading-none
            tracking-[0.12em]
            sm:text-[30px]"
        >
          VELORA
        </span>

        <span
          className={`mt-1 text-[6px]
            font-medium uppercase
            tracking-[0.18em]
            sm:text-[8px] sm:tracking-[0.25em]
            ${
              isLight
                ? "text-white/70"
                : "text-muted"
            }`}
        >
          Velora Furniture & Living
        </span>

      </div>
    </Link>
  );
}