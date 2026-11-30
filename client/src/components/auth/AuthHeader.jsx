import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import BrandLogo from "../common/BrandLogo";

export default function AuthHeader() {
  return (
    <header className="border-b border-border bg-white">

      <div
        className="mx-auto flex max-w-[1600px]
          items-center justify-between gap-4
          px-5 py-4 md:px-10 md:py-5"
      >

        {/* logo */}
        <BrandLogo />

        {/* Back to home button */}
        <Link
          to="/"
          className="group inline-flex items-center
            gap-2 rounded-full border border-border
            px-3 py-2 text-sm font-medium
            text-primary transition-all duration-300
            hover:border-primary hover:bg-soft-green
            sm:px-5 sm:py-3"
        >

          <ArrowLeft
            size={17}
            className="transition-transform duration-300
              motion-safe:group-hover:-translate-x-1"
          />

          <span className="hidden sm:inline">
            Back to home
          </span>

          <span className="sm:hidden">
            Home
          </span>

        </Link>

      </div>

    </header>
  );
}