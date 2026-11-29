import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function ShopSectionHeading({
  subtitle,
  title,
  description,
  link,
  linkText = "View all",
}) {
  return (
    <div className="mb-7 flex flex-wrap
      items-end justify-between gap-4 md:mb-9">

      <div>

        {subtitle && (
          <p className="mb-2 text-[11px]
            font-medium uppercase
            tracking-[0.2em] text-muted">
            {subtitle}
          </p>
        )}

        <h2 className="font-serif text-3xl
          text-heading md:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="mt-3 max-w-xl
            text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}

      </div>

      {link && (
        <Link
          to={link}
          className="group flex items-center gap-2
            text-sm font-medium text-primary
            hover:underline"
        >
          {linkText}

          <ArrowRight
            size={18}
            className="transition-transform
              group-hover:translate-x-1"
          />
        </Link>
      )}

    </div>
  );
}