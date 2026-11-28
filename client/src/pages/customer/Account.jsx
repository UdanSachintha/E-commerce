import { Link } from "react-router-dom";
import { Package, Heart } from "lucide-react";
import useAuth from "../../hooks/useAuth";

export default function Account() {
  const { user } = useAuth();

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <main className="mx-auto min-h-[70vh]
      max-w-3xl px-5 py-12">

      <h1 className="font-display text-4xl">
        My account
      </h1>

      <p className="mt-3 text-sm text-muted">
        A little more personal.
      </p>

      <section className="mt-8 rounded-xl
        border border-border bg-white p-6 md:p-8">

        <div className="flex items-center gap-5">

          <div className="flex h-20 w-20 items-center
            justify-center rounded-full bg-soft-green
            text-2xl font-semibold text-primary">
            {initials}
          </div>

          <div className="min-w-0">

            <h2 className="break-words text-xl font-semibold">
              {user.fullName}
            </h2>

            <p className="mt-1 text-sm
              capitalize text-muted">
              {user.role} account
            </p>

          </div>

        </div>

        <div className="mt-8 space-y-6
          border-t border-border pt-6">

          <div>
            <p className="text-xs text-muted">
              Full name
            </p>
            <p className="mt-2 break-words">
              {user.fullName}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Email address
            </p>
            <p className="mt-2 break-all">
              {user.email}
            </p>
          </div>

        </div>

        <div className="mt-8 grid grid-cols-2
          gap-4 border-t border-border pt-6">

          <Link
            to="/orders"
            className="flex flex-col items-center gap-3
              rounded-lg border border-border p-5
              text-sm hover:bg-soft-green"
          >
            <Package size={25} />
            My orders
          </Link>

          <Link
            to="/wishlist"
            className="flex flex-col items-center gap-3
              rounded-lg border border-border p-5
              text-sm hover:bg-soft-green"
          >
            <Heart size={25} />
            My wishlist
          </Link>

        </div>

      </section>

    </main>
  );
}