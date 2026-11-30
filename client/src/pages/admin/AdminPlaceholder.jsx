
import { Link } from "react-router-dom";

import {
  Construction,
  ArrowLeft,
} from "lucide-react";

import AdminPageHeading from
  "../../components/admin/AdminPageHeading";

export default function AdminPlaceholder({
  title,
  description,
  icon: Icon = Construction,
}) {
  return (
    <div>

      <AdminPageHeading
        eyebrow="Admin Management"
        title={title}
        description={description}
      />

      <section className="flex
        min-h-[420px] flex-col
        items-center justify-center
        rounded-2xl border
        border-[#E2E7E2]
        bg-white px-6 py-12
        text-center">

        <div className="flex h-24 w-24
          items-center justify-center
          rounded-2xl bg-soft-green
          text-primary">

          <Icon
            size={42}
            strokeWidth={1.5}
          />

        </div>

        <span className="mt-6
          rounded-full bg-[#F0F2EF]
          px-4 py-1.5 text-xs
          font-medium text-muted">

          Coming Soon

        </span>

        <h2 className="mt-4
          text-2xl font-semibold
          text-heading">

          {title}

        </h2>

        <p className="mt-3 max-w-md
          text-sm leading-7 text-muted">

          This management module will
          be implemented in an upcoming
          development stage.

        </p>

        <Link
          to="/admin"
          className="mt-7 inline-flex
            items-center gap-2
            rounded-lg bg-primary
            px-5 py-3 text-sm
            font-medium text-white
            hover:bg-heading"
        >

          <ArrowLeft size={17} />

          Back to Dashboard

        </Link>

      </section>

    </div>
  );
}
