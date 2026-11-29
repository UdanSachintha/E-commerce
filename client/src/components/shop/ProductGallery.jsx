
import { useEffect, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";

export default function ProductGallery({
  product,
}) {
  const images = product.images?.length
    ? product.images
    : [product.image];

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [zoomOpen, setZoomOpen] =
    useState(false);

  const previousImage = () => {
    setActiveIndex((previous) =>
      previous === 0
        ? images.length - 1
        : previous - 1
    );
  };

  const nextImage = () => {
    setActiveIndex((previous) =>
      previous === images.length - 1
        ? 0
        : previous + 1
    );
  };

  // Close enlarged image using Escape

  useEffect(() => {
    if (!zoomOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setZoomOpen(false);
      }

      if (event.key === "ArrowLeft") {
        setActiveIndex((previous) =>
          previous === 0
            ? images.length - 1
            : previous - 1
        );
      }

      if (event.key === "ArrowRight") {
        setActiveIndex((previous) =>
          previous === images.length - 1
            ? 0
            : previous + 1
        );
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [zoomOpen, images.length]);

  return (
    <div className="min-w-0 space-y-4">

      {/* Main product image */}

      <div className="group relative
        aspect-[4/4.5] overflow-hidden
        rounded-2xl bg-soft-green">

        <img
          src={images[activeIndex]}
          alt={`${product.name} - view ${activeIndex + 1}`}
          className="h-full w-full object-cover
            transition-transform duration-700
            group-hover:scale-105"
        />

        {/* Image enlargement button */}

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Enlarge product image"
          className="absolute right-4 top-4
            flex h-11 w-11 items-center
            justify-center rounded-full
            bg-white/95 text-primary
            shadow-sm transition-colors
            hover:bg-primary hover:text-white"
        >
          <Maximize2 size={19} />
        </button>

        {/* Image navigation */}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous image"
              className="absolute left-4 top-1/2
                flex h-10 w-10 -translate-y-1/2
                items-center justify-center
                rounded-full bg-white/95
                text-primary shadow-sm"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-4 top-1/2
                flex h-10 w-10 -translate-y-1/2
                items-center justify-center
                rounded-full bg-white/95
                text-primary shadow-sm"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        <div className="absolute bottom-4
          left-1/2 -translate-x-1/2
          rounded-full bg-black/50
          px-3 py-1.5 text-xs text-white">

          {activeIndex + 1} / {images.length}

        </div>

      </div>

      {/* Thumbnail images */}

      {images.length > 1 && (

        <div className="flex gap-3
          overflow-x-auto pb-2">

          {images.map((image, index) => (

            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() =>
                setActiveIndex(index)
              }
              aria-label={`View image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`h-20 w-20 shrink-0
                overflow-hidden rounded-lg
                border-2 p-1 transition-colors
                sm:h-24 sm:w-24
                ${
                  activeIndex === index
                    ? "border-primary"
                    : "border-transparent hover:border-border"
                }`}
            >

              <img
                src={image}
                alt={`${product.name} thumbnail ${index + 1}`}
                className="h-full w-full
                  rounded-md object-cover"
              />

            </button>

          ))}

        </div>

      )}

      {/* Enlarged image overlay */}

      {zoomOpen && (

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-[100]
            flex items-center justify-center
            bg-black/90 p-5 sm:p-12"
        >

          <button
            type="button"
            autoFocus
            aria-label="Close enlarged image"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5
              rounded-full bg-white/10
              p-3 text-white hover:bg-white/20"
          >
            <X size={26} />
          </button>

          <img
            src={images[activeIndex]}
            alt={product.name}
            onClick={(event) =>
              event.stopPropagation()
            }
            className="max-h-[85vh] max-w-full
              rounded-lg object-contain"
          />

        </div>

      )}

    </div>
  );
}
