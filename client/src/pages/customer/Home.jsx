import HeroSlider from
  "../../components/customer/HeroSlider";

import ServiceHighlights from
  "../../components/customer/ServiceHighlights";

import ShopByRoom from
  "../../components/customer/ShopByRoom";

import ShopByCategory from
  "../../components/customer/ShopByCategory";

import FeaturedProducts from
  "../../components/customer/FeaturedProducts";

import ProductCollections from
  "../../components/customer/ProductCollections";

export default function Home() {
  return (
    <main>

      <HeroSlider />

      <ServiceHighlights />

      <ShopByRoom />

      <ShopByCategory />

      <FeaturedProducts />

      <ProductCollections />

    </main>
  );
}