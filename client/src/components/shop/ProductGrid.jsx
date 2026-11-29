
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import ShopProductCard from
  "./ShopProductCard";

export default function ProductGrid({
  products,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-1
      gap-4 min-[420px]:grid-cols-2
      xl:grid-cols-3 2xl:grid-cols-4
      md:gap-5">

      {products.map((product, index) => (

        <motion.div
          key={product.id}
          layout={!reduceMotion}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 15 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,
            delay: reduceMotion
              ? 0
              : Math.min(index * 0.04, 0.2),
          }}
          className="min-w-0 h-full"
        >

          <ShopProductCard
            product={product}
          />

        </motion.div>

      ))}

    </div>
  );
}
