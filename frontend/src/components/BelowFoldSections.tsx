"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";
import type { GarmentProduct } from "@/data/lookbook";
import { productMatchesPreferredSize } from "@/lib/noirStore";
import { useAdminCategories } from "@/admin/adminStore";
import AboutStackSection from "@/components/AboutStackSection";
import NoirFooter from "@/components/NoirFooter";

interface BelowFoldSectionsProps {
  collectionsRef: React.RefObject<HTMLElement | null>;
  aboutRef: React.RefObject<HTMLElement | null>;
  products: GarmentProduct[];
  wishlistIds: Set<string>;
  preferredSize?: string | null;
  onToggleWishlist: (product: GarmentProduct) => void;
  onSelectProduct: (product: GarmentProduct) => void;
  onScrollToTop: () => void;
}

const INITIAL_VISIBLE_COUNT = 8;

export default function BelowFoldSections({
  collectionsRef,
  aboutRef,
  products,
  wishlistIds,
  preferredSize,
  onToggleWishlist,
  onSelectProduct,
  onScrollToTop,
}: BelowFoldSectionsProps) {
  const adminCategories = useAdminCategories();
  const filters = ["ALL", ...adminCategories];
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [fitOnly, setFitOnly] = useState(true);

  const sizeFilteredProducts =
    preferredSize && fitOnly
      ? products.filter((p) =>
          productMatchesPreferredSize(p.sizes, preferredSize),
        )
      : products;

  const filteredProducts =
    activeFilter === "ALL"
      ? sizeFilteredProducts
      : sizeFilteredProducts.filter((p) => p.category === activeFilter);

  const visibleProducts = showAllProducts
    ? filteredProducts
    : filteredProducts.slice(0, INITIAL_VISIBLE_COUNT);
  const hasMoreProducts = filteredProducts.length > INITIAL_VISIBLE_COUNT;

  return (
    <div className="relative z-10 w-full select-text">
      {/* COLLECTIONS SECTION */}
      <section
        ref={collectionsRef}
        id="collections"
        className="w-full px-5 md:px-10 pt-24 pb-20"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <h2 className="font-sans text-[28px] md:text-[36px] font-bold tracking-[0.12em] text-[#141518] uppercase">
            COLLECTION
          </h2>

          {/* Category Filter Pills + Active Fit Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {preferredSize && (
              <button
                type="button"
                onClick={() => {
                  setFitOnly((prev) => !prev);
                  setShowAllProducts(false);
                }}
                className={`px-4 py-2 rounded-full text-[10.5px] font-mono font-semibold tracking-[0.14em] uppercase transition-all cursor-pointer border ${
                  fitOnly
                    ? "bg-[#16171A] text-white border-[#16171A]"
                    : "bg-transparent text-[#4E535E] border-[#16171A]/20 hover:border-[#16171A]"
                }`}
              >
                {fitOnly ? `YOUR FIT: ${preferredSize}` : "ALL SIZES"}
              </button>
            )}
            {filters.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    setActiveFilter(filter);
                    setShowAllProducts(false);
                  }}
                  className={`px-4 py-2 rounded-full text-[10.5px] font-bold tracking-[0.14em] uppercase transition-all cursor-pointer ${
                    active
                      ? "bg-[#16171A] text-white"
                      : "bg-black/[0.04] text-[#4E535E] hover:bg-black/[0.08] hover:text-[#16171A]"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Garment Grid (2 columns on phone, 4 on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {visibleProducts.map((product) => {
            const isWished = wishlistIds.has(product.id);
            return (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="group relative rounded-2xl bg-black/[0.025] hover:bg-black/[0.05] p-3.5 sm:p-6 flex flex-col justify-between h-[255px] sm:h-[340px] lg:h-[360px] transition-colors duration-300 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    aria-label={`Save ${product.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(product);
                    }}
                    className="p-1 text-[#16171A] hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Heart
                      className="w-4 h-4"
                      strokeWidth={1.5}
                      fill={isWished ? "#16171A" : "none"}
                    />
                  </button>
                </div>

                <div className="flex-1 min-h-0 flex items-center justify-center py-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-[78%] object-contain drop-shadow-[0_12px_20px_rgba(18,20,28,0.08)] transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <div>
                  <h3 className="font-sans text-[11px] font-bold tracking-[0.11em] text-[#16171A] uppercase truncate">
                    {product.name}
                  </h3>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="font-mono text-[11.5px] text-[#5C616D]">
                      Rs. {product.price.toLocaleString()}
                    </p>
                    <span className="font-sans text-[9.5px] font-semibold tracking-[0.12em] text-[#16171A] opacity-0 group-hover:opacity-100 transition-opacity uppercase">
                      SELECT
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {hasMoreProducts && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllProducts((prev) => !prev)}
              className="px-7 py-3 rounded-full border border-[#16171A]/25 text-[10.5px] font-bold tracking-[0.16em] text-[#16171A] uppercase hover:bg-[#16171A] hover:text-white hover:border-[#16171A] transition-colors cursor-pointer"
            >
              {showAllProducts ? "SHOW LESS" : "VIEW MORE"}
            </button>
          </div>
        )}
      </section>

      {/* ABOUT SECTION: Sticky Editorial Stack */}
      <section
        ref={aboutRef}
        id="about"
        className="w-full bg-[#F3F4F7] text-[#111111]"
      >
        <AboutStackSection />

        {/* Footer */}
        <NoirFooter
          onScrollToTop={onScrollToTop}
          onSelectCollectionFilter={(filter) => setActiveFilter(filter)}
        />
      </section>
    </div>
  );
}
