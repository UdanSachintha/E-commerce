
import { Outlet } from "react-router-dom";

import ShopNavbar from "../components/shop/ShopNavbar";

import ShopContainer from
  "../components/shop/ShopContainer";

import ShopBreadcrumb from
  "../components/shop/ShopBreadcrumb";

import ShopFooter from
  "../components/shop/ShopFooter";

import BackToTop from
  "../components/shop/BackToTop";

import useScrollToTop from
  "../hooks/useScrollToTop";

export default function CustomerLayout() {
  useScrollToTop();

  return (
    <div
      className="flex min-h-dvh flex-col
        bg-background"
    >

      {/* Customer navigation */}

      <ShopNavbar />

      {/* Main shopping content */}

      <main
        id="shop-content"
        className="min-w-0 flex-1"
      >

        {/* Breadcrumb navigation */}

        <div className="border-b border-border">
          <ShopContainer>
            <ShopBreadcrumb />
          </ShopContainer>
        </div>

        {/* Current customer page */}

        <ShopContainer className="py-8 md:py-12">
          <Outlet />
        </ShopContainer>

      </main>

      {/* Customer footer */}

      <ShopFooter />

      {/* Floating back-to-top button */}

      <BackToTop />

    </div>
  );
}
