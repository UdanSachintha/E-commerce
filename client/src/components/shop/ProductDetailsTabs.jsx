
import { useState } from "react";

import {
  MessageSquare,
  Truck,
  PackageCheck,
} from "lucide-react";

const tabs = [
  "Description",
  "Specifications",
  "Delivery",
  "Reviews",
];

export default function ProductDetailsTabs({
  product,
}) {
  const [activeTab, setActiveTab] =
    useState("Description");

  return (
    <section className="overflow-hidden
      rounded-2xl border border-border
      bg-white">

      {/* Tab navigation */}

      <div className="flex overflow-x-auto
        border-b border-border px-4
        sm:px-8">

        {tabs.map((tab) => (

          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 border-b-2
              px-4 py-5 text-sm font-medium
              transition-colors sm:px-6
              ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-primary"
              }`}
          >
            {tab}
          </button>

        ))}

      </div>

      {/* Tab content */}

      <div className="min-h-[240px]
        p-6 sm:p-10">

        {/* Description */}

        {activeTab === "Description" && (

          <div className="max-w-4xl space-y-4">

            <h2 className="font-serif text-2xl
              text-heading">
              Designed for everyday living.
            </h2>

            <p className="text-sm leading-8
              text-muted sm:text-base">
              {product.description ||
                "Additional product information will be available soon."}
            </p>

          </div>

        )}

        {/* Specifications */}

        {activeTab === "Specifications" && (

          <div className="max-w-4xl">

            <h2 className="mb-6 font-serif
              text-2xl text-heading">
              Product specifications
            </h2>

            {Object.keys(
              product.specifications || {}
            ).length > 0 ? (

              <dl className="overflow-hidden
                rounded-xl border border-border">

                {Object.entries(
                  product.specifications
                ).map(([key, value], index) => (

                  <div
                    key={key}
                    className={`grid grid-cols-2
                      gap-4 px-5 py-4 text-sm
                      ${
                        index % 2 === 0
                          ? "bg-background"
                          : "bg-white"
                      }`}
                  >

                    <dt className="text-muted">
                      {key}
                    </dt>

                    <dd className="break-words
                      font-medium text-heading">
                      {value}
                    </dd>

                  </div>

                ))}

              </dl>

            ) : (

              <p className="text-sm text-muted">
                Specifications are not available yet.
              </p>

            )}

          </div>

        )}

        {/* Delivery */}

        {activeTab === "Delivery" && (

          <div className="space-y-6">

            <h2 className="font-serif text-2xl
              text-heading">
              Delivery information
            </h2>

            <div className="grid gap-4
              md:grid-cols-2">

              <div className="rounded-xl
                bg-background p-5">

                <Truck
                  size={27}
                  className="mb-4 text-primary"
                />

                <h3 className="font-semibold
                  text-heading">
                  Islandwide Delivery
                </h3>

                <p className="mt-3 text-sm
                  leading-7 text-muted">
                  Delivery options and charges
                  will be confirmed during
                  checkout based on your
                  delivery location.
                </p>

              </div>

              <div className="rounded-xl
                bg-background p-5">

                <PackageCheck
                  size={27}
                  className="mb-4 text-primary"
                />

                <h3 className="font-semibold
                  text-heading">
                  Product Handling
                </h3>

                <p className="mt-3 text-sm
                  leading-7 text-muted">
                  Furniture will be prepared
                  and packaged for delivery.
                  Assembly requirements depend
                  on the selected product.
                </p>

              </div>

            </div>

          </div>

        )}

        {/* Reviews */}

        {activeTab === "Reviews" && (

          <div className="flex flex-col
            items-center justify-center
            py-6 text-center">

            <div className="mb-5 flex
              h-16 w-16 items-center
              justify-center rounded-full
              bg-soft-green">

              <MessageSquare
                size={28}
                className="text-primary"
              />

            </div>

            <h2 className="font-serif text-2xl
              text-heading">
              No reviews yet
            </h2>

            <p className="mt-3 max-w-md
              text-sm leading-7 text-muted">
              Customer reviews and ratings
              will appear here once the
              review feature is available.
            </p>

          </div>

        )}

      </div>

    </section>
  );
}
