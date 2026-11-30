
import SectionHeading from "../common/SectionHeading";
import CollectionCard from "./CollectionCard";

import {
  collections,
} from "../../data/collections";

export default function ProductCollections() {
  return (
    <section
      aria-label="Furniture collections"
      className="overflow-hidden
        bg-background pt-8 pb-16
        md:pt-12 md:pb-24"
    >

      <div
        className="mx-auto max-w-[1440px]
          px-5 md:px-12"
      >

        {/* Section heading */}
        <SectionHeading
          subtitle="Designed for beautiful living"
          title="Discover Our Collections"
          description="Thoughtfully curated collections
            for the spaces you love and the way
            you live."
        />

        {/* Collection cards */}
        <div className="flex flex-col gap-8 md:gap-12">

          {collections.map((collection) => (

            <CollectionCard
              key={collection.id}
              collection={collection}
            />

          ))}

        </div>

      </div>

    </section>
  );
}
