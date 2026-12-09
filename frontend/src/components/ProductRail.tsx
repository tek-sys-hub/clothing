"use client";

import React, { useState } from "react";
import { Heart, Plus, Check } from "lucide-react";
import type { GarmentProduct } from "@/data/lookbook";
import { getSuggestedSizesForProduct } from "@/lib/noirStore";

interface ProductRailProps {
  products: GarmentProduct[];
  railContainerRef: React.RefObject<HTMLDivElement | null>;
  railTrackRef: React.RefObject<HTMLDivElement | null>;
  cardHeight: number;
  wishlistIds: Set<string>;
  preferredSize?: string | null;
  onToggleWishlist: (product: GarmentProduct) => void;
  onAddToCart: (product: GarmentProduct, size: string) => void;
  onSelectProduct: (product: GarmentProduct) => void;
}

export default function ProductRail({
  products,
  railContainerRef,
  railTrackRef,
  cardHeight,
  wishlistIds,
  preferredSize,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
}: ProductRailProps) {
  const [openSizeCardKey, setOpenSizeCardKey] = useState<string | null>(null);
  const [recentlyAddedKey, setRecentlyAddedKey] = useState<string | null>(null);

  const handleQuickSizeAdd = (
    e: React.MouseEvent,
    cardKey: string,
    product: GarmentProduct,
    size: string
  ) => {
    e.stopPropagation();
    onAddToCart(product, size);
    setOpenSizeCardKey(null);
    setRecentlyAddedKey(cardKey);
    window.setTimeout(() => {
      setRecentlyAddedKey((prev) => (prev === cardKey ? null : prev));
    }, 1100);
  };

  return (
    <aside
      ref={railContainerRef}
      className="hidden md:block relative md:w-[27.5%] md:min-w-[300px] md:max-w-[400px] md:h-full bg-transparent overflow-hidden shrink-0"
    >
      <div
        ref={railTrackRef}
        className="w-full will-change-transform"
        style={{ transform: "translate3d(0, 0px, 0)" }}
      >
        {products.map((product) => {
          const cardKey = product.id;
          const isWished = wishlistIds.has(product.id);
          const isPickingSize = openSizeCardKey === cardKey;
          const isAdded = recentlyAddedKey === cardKey;

          return (
            <div
              key={cardKey}
              style={{ height: `${cardHeight}px` }}
              className="w-full"
            >
              <div
                onClick={() => onSelectProduct(product)}
                className="group relative w-full h-full bg-transparent px-7 py-5 flex flex-col justify-between cursor-pointer transition-colors duration-300 hover:bg-black/[0.02]"
              >
                {/* Top Row: Wishlist Heart + Subtle Look Tag on Hover */}
                <div className="flex items-center justify-between z-10">
                  <button
                    type="button"
                    aria-label={`Save ${product.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(product);
                    }}
                    className="p-1 -ml-1 text-[#2A2D34] hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Heart
                      className="w-[15px] h-[15px]"
                      strokeWidth={1.4}
                      fill={isWished ? "#16171A" : "none"}
                    />
                  </button>
                </div>

                {/* Center: Isolated Studio Product Cutout */}
                <div className="relative flex-1 min-h-0 flex items-center justify-center py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    draggable={false}
                    className="max-h-full max-w-[74%] object-contain drop-shadow-[0_10px_16px_rgba(18,22,30,0.08)] transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                  />
                </div>

                {/* Inline Size Picker Pill (when + is clicked) */}
                {isPickingSize && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-4 right-4 bottom-12 z-20 rounded-xl bg-[#F4F5F8]/95 backdrop-blur-sm border border-[#16171A]/12 shadow-[0_8px_24px_rgba(0,0,0,0.08)] px-3 py-2 flex items-center justify-between"
                  >
                    <span className="font-sans text-[8.5px] font-bold tracking-[0.14em] text-[#6E737F] uppercase">
                      SIZE
                    </span>
                    <div className="font-mono flex items-center gap-1.5">
                      {(getSuggestedSizesForProduct(
                        product.sizes,
                        preferredSize,
                      ).length > 0
                        ? getSuggestedSizesForProduct(
                            product.sizes,
                            preferredSize,
                          )
                        : product.sizes
                      ).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={(e) =>
                            handleQuickSizeAdd(e, cardKey, product, sz)
                          }
                          className="px-2 py-1 rounded-md text-[9px] font-semibold tracking-[0.08em] text-[#16171A] hover:bg-[#16171A] hover:text-white transition-colors cursor-pointer"
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Row: Product Name + Price | Quick-Add '+' */}
                <div className="flex items-end justify-between gap-3 z-10">
                  <div className="min-w-0">
                    <h3 className="font-sans text-[10px] font-bold tracking-[0.11em] text-[#18191D] uppercase truncate">
                      {product.name}
                    </h3>
                    <p className="font-mono mt-1 text-[10.5px] font-normal tracking-[0.04em] text-[#6E737E]">
                      Rs. {product.price.toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Quick add ${product.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenSizeCardKey((prev) =>
                        prev === cardKey ? null : cardKey
                      );
                    }}
                    className={`w-7 h-7 -mr-1 -mb-1 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isAdded
                        ? "text-[#16171A] scale-110"
                        : "text-[#2A2D34] hover:text-black hover:rotate-90"
                    }`}
                  >
                    {isAdded ? (
                      <Check className="w-[15px] h-[15px]" strokeWidth={1.8} />
                    ) : (
                      <Plus className="w-[16px] h-[16px]" strokeWidth={1.35} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
