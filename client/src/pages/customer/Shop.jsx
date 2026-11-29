
import ShopWelcome from
  "../../components/shop/ShopWelcome";

import ShopHero from
  "../../components/shop/ShopHero";

import ShopQuickLinks from
  "../../components/shop/ShopQuickLinks";

import ShopCategories from
  "../../components/shop/ShopCategories";

import ShopProductSection from
  "../../components/shop/ShopProductSection";

import ShopCollectionBanner from
  "../../components/shop/ShopCollectionBanner";

import { shopProducts } from
  "../../data/shopProducts";

export default function Shop() {

  // Get new arrival products

  const newArrivals = shopProducts
    .filter((product) => product.isNew)
    .slice(0, 4);

  // Get best-selling products

  const bestSellers = shopProducts
    .filter((product) => product.isBestSeller)
    .slice(0, 4);

  return (
    <div className="w-full space-y-12
      md:space-y-16 lg:space-y-20">

      {/* Welcome and shopping hero */}

      <div className="space-y-7">

        <ShopWelcome />

        <ShopHero />

      </div>

      {/* Quick customer navigation */}

      <ShopQuickLinks />

      {/* Furniture categories */}

      <ShopCategories />

      {/* New arrivals */}

      <ShopProductSection
        subtitle="Fresh in store"
        title="New Arrivals"
        description="Discover the latest additions to our thoughtfully curated collection."
        products={newArrivals}
        link="/products?sort=newest"
      />

      {/* Featured collection */}

      <ShopCollectionBanner />

      {/* Best-selling products */}

      <ShopProductSection
        subtitle="Customer favourites"
        title="Best Sellers"
        description="Discover featured pieces from our furniture collection."
        products={bestSellers}
        link="/products?collection=best-sellers"
      />

    </div>
  );
}
