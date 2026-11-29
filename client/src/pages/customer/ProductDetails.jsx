
import { useEffect } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import ProductGallery from
  "../../components/shop/ProductGallery";

import ProductInformation from
  "../../components/shop/ProductInformation";

import ProductDetailsTabs from
  "../../components/shop/ProductDetailsTabs";

import RelatedProducts from
  "../../components/shop/RelatedProducts";

import ProductNotFound from
  "../../components/shop/ProductNotFound";

import { shopProducts } from
  "../../data/shopProducts";

import { productDetails } from
  "../../data/productDetails";

export default function ProductDetails() {
  const { id } = useParams();

  const reduceMotion = useReducedMotion();

  // Find the product using its ID

  const product = shopProducts.find(
    (item) => String(item.id) === id
  );

  // Scroll to the top when the product changes

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [id]);

  // Update browser tab title

  useEffect(() => {
    const previousTitle = document.title;

    document.title = product
      ? `${product.name} | VELORA`
      : "Product Not Found | VELORA";

    return () => {
      document.title = previousTitle;
    };
  }, [product]);

  // Handle invalid product IDs

  if (!product) {
    return <ProductNotFound />;
  }

  // Combine basic and detailed product information

  const completeProduct = {
    ...product,
    ...productDetails[product.id],
  };

  return (
    <motion.div
      key={id}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
      }}
      className="w-full space-y-10
        lg:space-y-16"
    >

      {/* Back to catalogue */}

      <Link
        to="/products"
        className="inline-flex items-center
          gap-2 text-sm text-muted
          transition-colors hover:text-primary"
      >

        <ArrowLeft size={17} />

        Back to collection

      </Link>

      {/* Main product details */}

      <div className="grid items-start
        gap-8 lg:grid-cols-2
        lg:gap-12 xl:gap-16">

        <ProductGallery
          key={`gallery-${id}`}
          product={completeProduct}
        />

        <ProductInformation
          key={`information-${id}`}
          product={completeProduct}
        />

      </div>

      {/* Additional product information */}

      <ProductDetailsTabs
        key={`tabs-${id}`}
        product={completeProduct}
      />

      {/* Related product recommendations */}

      <RelatedProducts
        product={completeProduct}
      />

    </motion.div>
  );
}
