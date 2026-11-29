
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import ShopSectionHeading from
  "./ShopSectionHeading";

import ShopProductCard from
  "./ShopProductCard";

export default function ShopProductSection({
  subtitle,
  title,
  description,
  products = [],
  link = "/products",
}) {
  const reduceMotion = useReducedMotion();

  if (products.length === 0) {
    return null;
  }

  return (
    <section>

      <ShopSectionHeading
        subtitle={subtitle}
        title={title}
        description={description}
        link={link}
        linkText="View all"
      />

      <div className="grid grid-cols-2
        gap-3 md:gap-6 lg:grid-cols-4">

        {products.map((product, index) => (

          <motion.div
            key={product.id}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 30 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.5,
              delay: reduceMotion
                ? 0
                : (index % 4) * 0.1,
            }}
            className="h-full"
          >

            <ShopProductCard
              product={product}
            />

          </motion.div>

        ))}

      </div>

    </section>
  );
}
