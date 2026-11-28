
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="grid overflow-hidden rounded-xl
      bg-cream lg:grid-cols-[43%_57%]">

      {/* Left content */}
      <div className="flex flex-col justify-center
        px-7 py-12 md:px-10 lg:py-10">

        <p className="mb-8 text-[11px] font-semibold
          uppercase tracking-wide text-primary">
          Considered design. Everyday joy.
        </p>

        <h1 className="font-display text-4xl
          leading-[1.25] text-heading md:text-5xl
          xl:text-[54px]">
          Make room
          <br />
          for better living.
        </h1>

        <p className="mt-5 max-w-md text-sm
          leading-relaxed text-muted md:text-base">
          Beautiful essentials for the spaces you call home.
          Designed with intention. Made to stay.
        </p>

        <Link
          to="/products"
          className="mt-10 inline-flex w-fit items-center
            gap-2 rounded-md bg-primary px-5 py-4
            text-sm font-medium text-white
            hover:bg-heading"
        >
          Explore the collection
          <ArrowRight size={16} />
        </Link>

      </div>

      {/* Right image */}
      <div className="relative min-h-[300px] lg:h-[420px]">

        <img
          src="/src/assets/hero1.jpg"
          alt="Thoughtfully furnished living room"
          className="absolute inset-0 h-full w-full
            object-cover"
        />

        <span className="absolute bottom-6 right-8
          rounded bg-cream/80 px-3 py-1 text-[10px]
          uppercase tracking-wide text-heading">
          The Everyday Collection  2026
        </span>

      </div>

    </section>
  );
}
