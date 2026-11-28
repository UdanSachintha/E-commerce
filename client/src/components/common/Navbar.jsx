import AccountMenu from "./AccountMenu";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";

const navLinks = [
  { label: "Shop all", path: "/products" },
  { label: "Furniture", path: "/products?category=furniture" },
  { label: "Lighting", path: "/products?category=lighting" },
  { label: "Decor", path: "/products?category=decor" },
  { label: "Our story", path: "/about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-border bg-white">

      {/* Main navigation */}
      <div className="mx-auto flex h-20 max-w-[1600px]
        items-center justify-between px-5 lg:px-14">

        <div className="flex items-center gap-10 xl:gap-28">

          <Link to="/"
            className="text-3xl font-bold tracking-tight">
            Velora
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="text-sm font-medium
                  hover:text-muted"
              >
                {link.label}
              </Link>
            ))}
          </nav>

        </div>

        {/* Navigation icons */}
        <div className="flex items-center gap-5 md:gap-8">

          <Link to="/products" aria-label="Search products">
            <Search size={22} strokeWidth={1.7} />
          </Link>

          <AccountMenu />

          <Link to="/wishlist" aria-label="Wishlist">
            <Heart size={23} strokeWidth={1.7} />
          </Link>

          <Link to="/cart"
            aria-label="Shopping cart"
            className="flex items-center gap-2">
            <ShoppingBag size={23} strokeWidth={1.7} />
            <span className="text-xs">0</span>
          </Link>

          <button
            className="lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="flex flex-col gap-4 border-t
          border-border px-6 py-5 lg:hidden">

          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}

        </nav>
      )}

    </header>
  );
}
