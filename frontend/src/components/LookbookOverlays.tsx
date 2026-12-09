"use client";

import React, { useState } from "react";
import { X, Minus, Plus, ArrowRight, Heart, Check } from "lucide-react";
import type { GarmentProduct, RunwayLook } from "@/data/lookbook";
import { getSuggestedSizesForProduct } from "@/lib/noirStore";

export interface CartItem {
  product: GarmentProduct;
  size: string;
  color: string;
  quantity: number;
}

interface ColorOption {
  name: string;
  hex: string;
}

const NOIR_COLOR_SWATCHES: ColorOption[] = [
  { name: "Jet Black", hex: "#141518" },
  { name: "Charcoal", hex: "#3A3D45" },
  { name: "Ash Grey", hex: "#9499A3" },
  { name: "Chalk White", hex: "#ECEEF2" },
  { name: "Warm Stone", hex: "#C8C3B8" },
];

function inferColorHex(colorway: string): string {
  const lower = colorway.toLowerCase();
  if (lower.includes("white") || lower.includes("ivory") || lower.includes("chalk") || lower.includes("ecru")) {
    return "#ECEEF2";
  }
  if (lower.includes("stone") || lower.includes("sand") || lower.includes("taupe") || lower.includes("beige")) {
    return "#C8C3B8";
  }
  if (lower.includes("grey") || lower.includes("gray") || lower.includes("ash") || lower.includes("silver") || lower.includes("heather")) {
    return "#9499A3";
  }
  if (lower.includes("charcoal") || lower.includes("slate") || lower.includes("graphite") || lower.includes("smoke")) {
    return "#3A3D45";
  }
  if (lower.includes("olive") || lower.includes("moss") || lower.includes("khaki")) {
    return "#4A5043";
  }
  if (lower.includes("navy") || lower.includes("midnight") || lower.includes("indigo")) {
    return "#1F2633";
  }
  return "#141518";
}

function getColorOptionsForProduct(product: GarmentProduct): ColorOption[] {
  if (product.colors && product.colors.length > 0) {
    return product.colors;
  }
  const primary: ColorOption = {
    name: product.colorway,
    hex: inferColorHex(product.colorway),
  };
  const extras = NOIR_COLOR_SWATCHES.filter(
    (opt) =>
      opt.name.toLowerCase() !== primary.name.toLowerCase() &&
      opt.hex.toLowerCase() !== primary.hex.toLowerCase(),
  );
  return [primary, ...extras.slice(0, 3)];
}

interface LookbookOverlaysProps {
  looks: RunwayLook[];
  allProducts: GarmentProduct[];
  activeOverlay:
    | null
    | "CART"
    | "WISHLIST"
    | "SEARCH"
    | "LOOKBOOK_GRID"
    | "BOOKNOIR"
    | "LOGIN"
    | "SIGNUP";
  selectedProduct: GarmentProduct | null;
  shopLookTarget: RunwayLook | null;
  cart: CartItem[];
  wishlistIds: Set<string>;
  preferredSize?: string | null;
  onCloseAll: () => void;
  onAddToCart: (product: GarmentProduct, size: string, color?: string) => void;
  onUpdateCartQty: (
    productId: string,
    size: string,
    delta: number,
    color?: string,
  ) => void;
  onToggleWishlist: (product: GarmentProduct) => void;
  onJumpToLook: (lookIndex: number) => void;
  onSelectProduct: (product: GarmentProduct) => void;
}

export default function LookbookOverlays({
  looks,
  allProducts,
  activeOverlay,
  selectedProduct,
  shopLookTarget,
  cart,
  wishlistIds,
  preferredSize,
  onCloseAll,
  onAddToCart,
  onUpdateCartQty,
  onToggleWishlist,
  onJumpToLook,
  onSelectProduct,
}: LookbookOverlaysProps) {
  const [pickedSizes, setPickedSizes] = useState<Record<string, string>>({});
  const [pickedColors, setPickedColors] = useState<Record<string, string>>({});
  const [pickedImageIdx, setPickedImageIdx] = useState<Record<string, number>>(
    {},
  );
  const [lookSizes, setLookSizes] = useState<Record<string, string>>({});
  const [lookColors, setLookColors] = useState<Record<string, string>>({});
  const [showAllSizesInModal, setShowAllSizesInModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkoutDone, setCheckoutDone] = useState(false);

  const isOpen =
    activeOverlay !== null ||
    selectedProduct !== null ||
    shopLookTarget !== null;

  if (!isOpen) return null;

  const subtotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const wishlistProducts = allProducts.filter((p) => wishlistIds.has(p.id));

  const filteredSearch = allProducts.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.colorway.toLowerCase().includes(q) ||
      `look 0${p.lookNumber}`.includes(q)
    );
  });

  return (
    <div
      onClick={onCloseAll}
      className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] flex justify-end transition-opacity duration-200 select-text"
    >
      {/* 1. Centered Product Popup Modal (No heading, no dividers) */}
      {selectedProduct && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="noir-popup-card relative m-auto w-[94vw] max-w-[820px] rounded-3xl bg-[#F4F5F8] shadow-[0_28px_72px_rgba(16,18,24,0.22)] p-8 md:p-12 grid grid-cols-1 md:grid-cols-[1.02fr_1.08fr] gap-8 md:gap-11 items-center"
        >
          {/* Top-right Close Button */}
          <button
            type="button"
            aria-label="Close popup"
            onClick={onCloseAll}
            className="absolute top-6 right-6 p-2 text-[#16171A]/70 hover:text-[#16171A] transition-colors cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left: Floating Garment Cutout + Optional Multi-Image Thumbnails + Wishlist Heart */}
          {(() => {
            const gallery =
              selectedProduct.images && selectedProduct.images.length > 0
                ? selectedProduct.images
                : [selectedProduct.image];
            const activeIdx = Math.min(
              pickedImageIdx[selectedProduct.id] || 0,
              gallery.length - 1,
            );

            return (
              <div className="relative flex flex-col items-center">
                <div className="relative w-full h-[250px] md:h-[360px] flex items-center justify-center p-4">
                  <button
                    type="button"
                    aria-label="Save piece"
                    onClick={() => onToggleWishlist(selectedProduct)}
                    className="absolute top-0 left-0 p-2 text-[#16171A] hover:scale-110 transition-transform cursor-pointer z-10"
                  >
                    <Heart
                      className="w-5 h-5"
                      strokeWidth={1.55}
                      fill={
                        wishlistIds.has(selectedProduct.id) ? "#16171A" : "none"
                      }
                    />
                  </button>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={gallery[activeIdx]}
                    alt={selectedProduct.name}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(18,20,28,0.11)]"
                  />
                </div>

                {gallery.length > 1 && (
                  <div className="mt-2 flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
                    {gallery.map((src, idx) => (
                      <button
                        key={`${src.slice(0, 24)}-${idx}`}
                        type="button"
                        onClick={() =>
                          setPickedImageIdx((prev) => ({
                            ...prev,
                            [selectedProduct.id]: idx,
                          }))
                        }
                        className={`w-12 h-12 rounded-xl bg-black/[0.04] p-1.5 flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                          activeIdx === idx
                            ? "border-[#16171A]"
                            : "border-transparent opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${selectedProduct.name} view ${idx + 1}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Right: Garment Info, Size Picker & Add to Bag */}
          <div className="flex flex-col justify-center pr-2">
            <h2 className="font-sans text-[18px] md:text-[21px] font-bold tracking-[0.12em] text-[#16171A] uppercase leading-snug pr-6">
              {selectedProduct.name}
            </h2>
            <p className="font-mono mt-2 text-[16px] font-medium text-[#4E535E] tracking-[0.04em]">
              Rs. {selectedProduct.price.toLocaleString()}
            </p>

            <div className="font-body mt-5 space-y-2 text-[13px] text-[#5A5F6B] leading-relaxed">
              <p>
                <span className="font-sans font-bold text-[#16171A] uppercase tracking-[0.1em] text-[11px] mr-2">
                  Colorway:
                </span>
                {pickedColors[selectedProduct.id] || selectedProduct.colorway}
              </p>
              <p>
                <span className="font-sans font-bold text-[#16171A] uppercase tracking-[0.1em] text-[11px] mr-2">
                  Fabrication:
                </span>
                {selectedProduct.fabrication}
              </p>
            </div>

            {/* Color Picker */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-sans text-[10.5px] font-bold tracking-[0.15em] text-[#16171A] uppercase">
                  SELECT COLOR
                </span>
                <span className="font-mono text-[10px] tracking-[0.08em] text-[#5A5F6B] uppercase">
                  {pickedColors[selectedProduct.id] || selectedProduct.colorway}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {getColorOptionsForProduct(selectedProduct).map((opt) => {
                  const activeColor =
                    pickedColors[selectedProduct.id] ||
                    selectedProduct.colorway;
                  const isActive = activeColor === opt.name;
                  const isLight =
                    opt.hex === "#ECEEF2" || opt.hex === "#C8C3B8";
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      title={opt.name}
                      aria-label={`Select color ${opt.name}`}
                      onClick={() =>
                        setPickedColors((prev) => ({
                          ...prev,
                          [selectedProduct.id]: opt.name,
                        }))
                      }
                      style={{ backgroundColor: opt.hex }}
                      className={`w-7 h-7 rounded-full transition-all cursor-pointer ${
                        isLight ? "border border-[#16171A]/20" : ""
                      } ${
                        isActive
                          ? "ring-2 ring-offset-2 ring-offset-[#F4F5F8] ring-[#16171A] scale-105"
                          : "opacity-80 hover:opacity-100 hover:scale-105"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-sans text-[10.5px] font-bold tracking-[0.15em] text-[#16171A] uppercase">
                  {preferredSize && !showAllSizesInModal
                    ? `YOUR SIZE (${preferredSize})`
                    : "SELECT SIZE"}
                </span>
                {preferredSize && (
                  <button
                    type="button"
                    onClick={() => setShowAllSizesInModal((prev) => !prev)}
                    className="font-mono text-[9.5px] tracking-[0.12em] text-[#6E737F] hover:text-[#16171A] uppercase cursor-pointer"
                  >
                    {showAllSizesInModal ? "My Fit Only" : "All Sizes"}
                  </button>
                )}
              </div>
              {(() => {
                const matched = getSuggestedSizesForProduct(
                  selectedProduct.sizes,
                  preferredSize,
                );
                const visibleSizes =
                  preferredSize && !showAllSizesInModal && matched.length > 0
                    ? matched
                    : selectedProduct.sizes;
                const defaultSize =
                  matched[0] ||
                  selectedProduct.sizes[1] ||
                  selectedProduct.sizes[0];
                const activeSize =
                  pickedSizes[selectedProduct.id] || defaultSize;

                return (
                  <div className="font-mono grid grid-cols-4 gap-2.5">
                    {visibleSizes.map((sz) => {
                      const active = activeSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setPickedSizes((prev) => ({
                              ...prev,
                              [selectedProduct.id]: sz,
                            }))
                          }
                          className={`py-2.5 text-[11.5px] font-semibold tracking-[0.12em] rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? "border-[#16171A] bg-[#16171A] text-white"
                              : "border-[#16171A]/18 text-[#16171A] hover:border-[#16171A]"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => {
                  const matched = getSuggestedSizesForProduct(
                    selectedProduct.sizes,
                    preferredSize,
                  );
                  const fallbackSize =
                    matched[0] ||
                    selectedProduct.sizes[1] ||
                    selectedProduct.sizes[0];
                  onAddToCart(
                    selectedProduct,
                    pickedSizes[selectedProduct.id] || fallbackSize,
                    pickedColors[selectedProduct.id] ||
                      selectedProduct.colorway,
                  );
                  onCloseAll();
                }}
                className="w-full py-4 rounded-xl bg-[#16171A] text-white text-[11.5px] font-semibold tracking-[0.18em] uppercase hover:bg-[#2C2E35] transition-colors cursor-pointer"
              >
                ADD TO BAG · Rs. {selectedProduct.price.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Shop The Complete Look Slide-Over */}
      {shopLookTarget && !selectedProduct && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[440px] h-full bg-[#F3F4F7] shadow-2xl flex flex-col p-7 overflow-y-auto"
        >
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-[#111111]/10">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#7D828C] uppercase">
                  SHOP THE LOOK
                </p>
                <h2 className="mt-1 text-[15px] font-semibold tracking-[0.16em] text-[#16171A] uppercase">
                  LOOK 0{shopLookTarget.lookNumber} · {shopLookTarget.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseAll}
                className="p-1 text-[#16171A] hover:opacity-60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-4 text-[11.5px] text-[#666B75] leading-relaxed">
              {shopLookTarget.editorialNote}
            </p>

            <div className="mt-6 divide-y divide-[#111111]/10">
              {shopLookTarget.products.map((prod) => {
                const matchedSizes = getSuggestedSizesForProduct(
                  prod.sizes,
                  preferredSize,
                );
                const visibleLookSizes =
                  preferredSize && matchedSizes.length > 0
                    ? matchedSizes
                    : prod.sizes;
                const chosenSize =
                  lookSizes[prod.id] ||
                  matchedSizes[0] ||
                  prod.sizes[1] ||
                  prod.sizes[0];
                const chosenColor = lookColors[prod.id] || prod.colorway;
                const colorOptions = getColorOptionsForProduct(prod);

                return (
                  <div
                    key={prod.id}
                    onClick={() => onSelectProduct(prod)}
                    className="py-5 first:pt-2 bg-transparent flex gap-4 items-center cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-22 h-24 object-contain shrink-0 drop-shadow-[0_10px_18px_rgba(18,20,28,0.09)]"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[10.5px] font-semibold tracking-[0.12em] text-[#16171A] uppercase truncate">
                        {prod.name}
                      </h3>
                      <p className="font-mono text-[10.5px] text-[#5C616D] mt-0.5 truncate">
                        Rs. {prod.price.toLocaleString()} · {chosenColor}
                      </p>

                      {/* Color Swatch Options */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-2 mt-2.5"
                      >
                        {colorOptions.map((opt) => {
                          const isActive = chosenColor === opt.name;
                          const isLight =
                            opt.hex === "#ECEEF2" || opt.hex === "#C8C3B8";
                          return (
                            <button
                              key={opt.name}
                              type="button"
                              title={opt.name}
                              aria-label={`Select color ${opt.name}`}
                              onClick={() =>
                                setLookColors((prev) => ({
                                  ...prev,
                                  [prod.id]: opt.name,
                                }))
                              }
                              style={{ backgroundColor: opt.hex }}
                              className={`w-4 h-4 rounded-full transition-all cursor-pointer ${
                                isLight ? "border border-[#16171A]/25" : ""
                              } ${
                                isActive
                                  ? "ring-[1.5px] ring-offset-2 ring-offset-[#F3F4F7] ring-[#16171A] scale-105"
                                  : "opacity-75 hover:opacity-100"
                              }`}
                            />
                          );
                        })}
                      </div>

                      {/* Size Options */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1.5 mt-2.5"
                      >
                        {visibleLookSizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setLookSizes((prev) => ({
                                ...prev,
                                [prod.id]: sz,
                              }))
                            }
                            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.08em] border cursor-pointer transition-colors ${
                              chosenSize === sz
                                ? "border-[#16171A] bg-[#16171A] text-white"
                                : "border-[#16171A]/20 bg-transparent text-[#16171A] hover:border-[#16171A]"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>

                      {/* Per-Product Buy Button */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mt-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(prod, chosenSize, chosenColor);
                            onCloseAll();
                          }}
                          className="px-4 py-1.5 rounded-lg bg-[#16171A] text-white text-[9.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2E35] transition-colors cursor-pointer"
                        >
                          BUY
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Shopping Bag Drawer */}
      {activeOverlay === "CART" && !selectedProduct && !shopLookTarget && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[420px] h-full bg-white shadow-2xl flex flex-col justify-between p-7"
        >
          <div className="flex items-center justify-between pb-5 border-b border-[#ECEEF2]">
            <h2 className="text-[12px] font-semibold tracking-[0.18em] text-[#16171A] uppercase">
              SHOPPING BAG ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <button
              type="button"
              onClick={onCloseAll}
              className="p-1 text-[#16171A] hover:opacity-60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <p className="text-[11px] tracking-[0.16em] text-[#8A8F99] uppercase">
                  YOUR NOIR BAG IS EMPTY
                </p>
                <p className="mt-2 text-[11px] text-[#A0A5AF] max-w-[230px]">
                  Explore the Autumn Winter 2026 runway looks and tap + to add
                  pieces.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="flex gap-4 pb-4 border-b border-[#F0F2F5] items-center"
                >
                  <div className="w-18 h-20 bg-[#F7F8FA] p-2 flex items-center justify-center shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[9.5px] font-semibold tracking-[0.12em] text-[#16171A] uppercase truncate">
                      {item.product.name}
                    </h3>
                    <p className="mt-1 text-[10px] text-[#7D828C] tracking-[0.08em]">
                      {item.color} · SIZE: {item.size} · Rs.{" "}
                      {item.product.price.toLocaleString()}
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCartQty(
                            item.product.id,
                            item.size,
                            -1,
                            item.color,
                          )
                        }
                        className="w-5 h-5 border border-[#E0E3EA] flex items-center justify-center text-[#16171A] cursor-pointer"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="text-[10.5px] font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCartQty(
                            item.product.id,
                            item.size,
                            1,
                            item.color,
                          )
                        }
                        className="w-5 h-5 border border-[#E0E3EA] flex items-center justify-center text-[#16171A] cursor-pointer"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="pt-4 border-t border-[#ECEEF2]">
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] uppercase mb-4">
                <span>SUBTOTAL</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutDone(true)}
                className="w-full py-3.5 bg-[#16171A] text-white text-[10.5px] font-semibold tracking-[0.2em] uppercase hover:bg-[#2C2E35] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {checkoutDone ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> ORDER RESERVED AT ATELIER
                  </>
                ) : (
                  <>
                    PROCEED TO CHECKOUT <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. Wishlist Drawer */}
      {activeOverlay === "WISHLIST" && !selectedProduct && !shopLookTarget && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[400px] h-full bg-white shadow-2xl flex flex-col p-7"
        >
          <div className="flex items-center justify-between pb-5 border-b border-[#ECEEF2]">
            <h2 className="text-[12px] font-semibold tracking-[0.18em] text-[#16171A] uppercase">
              SAVED PIECES ({wishlistProducts.length})
            </h2>
            <button
              type="button"
              onClick={onCloseAll}
              className="p-1 text-[#16171A] hover:opacity-60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-5 space-y-4">
            {wishlistProducts.length === 0 ? (
              <p className="text-center py-16 text-[11px] tracking-[0.15em] text-[#8A8F99] uppercase">
                NO SAVED PIECES YET
              </p>
            ) : (
              wishlistProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center gap-4 pb-4 border-b border-[#F0F2F5]"
                >
                  <div className="w-16 h-18 bg-[#F7F8FA] p-2 flex items-center justify-center shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[9.5px] font-semibold tracking-[0.12em] uppercase truncate">
                      {prod.name}
                    </h3>
                    <p className="text-[10px] text-[#7D828C] mt-0.5">
                      Rs. {prod.price.toLocaleString()} · LOOK 0{prod.lookNumber}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onAddToCart(prod, prod.sizes[1])}
                        className="text-[9px] font-semibold tracking-[0.14em] uppercase underline cursor-pointer"
                      >
                        ADD TO BAG
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToLook(prod.lookNumber - 1);
                          onCloseAll();
                        }}
                        className="text-[9px] font-semibold tracking-[0.14em] text-[#7D828C] uppercase hover:text-[#16171A] cursor-pointer"
                      >
                        RUNWAY
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. Search Modal */}
      {activeOverlay === "SEARCH" && !selectedProduct && !shopLookTarget && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[460px] h-full bg-white shadow-2xl flex flex-col p-7"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#16171A]">
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH GARMENTS, SILHOUETTES, LOOKS..."
              className="w-full text-[11px] tracking-[0.14em] uppercase placeholder:text-[#A6ABB5] focus:outline-none"
            />
            <button
              type="button"
              onClick={onCloseAll}
              className="p-1 text-[#16171A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-5 space-y-3">
            {filteredSearch.map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => {
                  onJumpToLook(prod.lookNumber - 1);
                  onCloseAll();
                }}
                className="w-full flex items-center gap-4 p-2.5 hover:bg-[#F6F8FA] text-left transition-colors cursor-pointer"
              >
                <div className="w-14 h-14 bg-[#F7F8FA] p-1.5 flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9.5px] font-semibold tracking-[0.13em] text-[#16171A] uppercase truncate">
                    {prod.name}
                  </p>
                  <p className="text-[10px] text-[#7D828C] mt-0.5">
                    LOOK 0{prod.lookNumber} · {prod.category} · Rs.{" "}
                    {prod.price.toLocaleString()}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. Full 7-Look Studio Index Modal (THE NOIR STUDIO / LOOKBOOK / COLLECTIONS) */}
      {activeOverlay === "LOOKBOOK_GRID" &&
        !selectedProduct &&
        !shopLookTarget && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="m-auto w-[92vw] max-w-[1080px] max-h-[84vh] bg-white shadow-2xl p-8 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between pb-5 border-b border-[#ECEEF2]">
              <div>
                <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#8A8F99] uppercase">
                  NOIR MENSWEAR · AUTUMN WINTER 2026
                </p>
                <h2 className="mt-1 text-[15px] font-semibold tracking-[0.18em] text-[#16171A] uppercase">
                  COMPLETE RUNWAY INDEX · 07 LOOKS
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseAll}
                className="p-1.5 text-[#16171A] hover:opacity-60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-6 overflow-y-auto">
              {looks.map((lk, idx) => (
                <button
                  key={lk.id}
                  type="button"
                  onClick={() => {
                    onJumpToLook(idx);
                    onCloseAll();
                  }}
                  className="group bg-[#F4F6F9] hover:bg-[#EAEFF5] p-3 flex flex-col items-center justify-between transition-colors cursor-pointer text-left"
                >
                  <div className="h-[210px] w-full flex items-end justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={lk.modelImage}
                      alt={lk.title}
                      className="h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="w-full pt-3 border-t border-white/80 mt-2">
                    <p className="text-[10px] font-bold tracking-[0.16em] text-[#16171A]">
                      LOOK 0{lk.lookNumber}
                    </p>
                    <p className="text-[8.5px] tracking-[0.11em] text-[#6E737D] uppercase truncate mt-0.5">
                      {lk.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

      {/* 7. BOOKNOIR / BE NOIR Atelier Manifesto */}
      {activeOverlay === "BOOKNOIR" && !selectedProduct && !shopLookTarget && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="m-auto w-[90vw] max-w-[560px] bg-white shadow-2xl p-9 relative"
        >
          <button
            type="button"
            onClick={onCloseAll}
            className="absolute top-6 right-6 p-1 text-[#16171A] hover:opacity-60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/noir-monogram.png"
              alt="NOIR Monogram"
              className="h-14 w-auto object-contain mb-5"
            />
            <p className="text-[9.5px] font-semibold tracking-[0.22em] text-[#8A8F99] uppercase">
              ABOUT NOIR
            </p>
            <h2 className="mt-2 text-[18px] font-light tracking-[0.2em] text-[#16171A] uppercase">
              AUTUMN WINTER 2026
            </h2>
            <p className="mt-5 text-[12px] leading-[1.85] text-[#585D67] max-w-[420px]">
              Conceived as a study in proportion, shadow, and utilitarian ease,
              NOIR Menswear AW26 pairs heavyweight 510gsm Japanese loopback
              jerseys and 700-fill matte ripstop outerwear with fluid pleated
              wool tailoring.
            </p>
            <button
              type="button"
              onClick={onCloseAll}
              className="mt-7 px-8 py-3 bg-[#16171A] text-white text-[10px] font-semibold tracking-[0.2em] uppercase cursor-pointer"
            >
              RETURN TO RUNWAY
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

