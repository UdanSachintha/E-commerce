export default function ShopContainer({
  children,
  className = "",
}) {
  return (
    <div
      className={`mx-auto w-full max-w-[1440px]
        px-4 sm:px-6 lg:px-10 xl:px-12
        ${className}`}
    >
      {children}
    </div>
  );
}