
export default function AuthLayout({ children }) {
  return (
    <main className="mx-auto grid max-w-[1600px]
      gap-8 p-5 md:p-8 lg:grid-cols-2">

      {/* Left image section */}
      <div className="relative hidden h-[600px] self-start
        overflow-hidden rounded-lg lg:block">

        <img
          src="/src/assets/auth-interior.jpg"
          alt="A warm and welcoming home interior"
          className="absolute inset-0 h-full w-full
            object-cover"
        />

        {/* Promotional content */}
        <div className="absolute bottom-7 left-7
          right-7 rounded-lg bg-primary p-7
          text-white">

          <h2 className="font-display text-3xl
            leading-snug xl:text-4xl">

            A little more home.
            <br />
            A little more you.

          </h2>

          <p className="mt-5 text-sm
            leading-relaxed text-white/80">

            Thoughtful pieces. Meaningful spaces.
            Welcome to forma.

          </p>

        </div>

      </div>

      {/* Right form section */}
      <section className="flex items-center justify-center
        px-2 py-8 md:px-8 lg:min-h-[600px] lg:py-0">

        <div className="w-full max-w-[520px]">
          {children}
        </div>

      </section>

    </main>
  );
}
