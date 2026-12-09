"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  User,
  X,
  Plus,
  Minus,
  Check,
} from "lucide-react";
import type { GarmentProduct } from "@/data/lookbook";
import type { CartItem } from "@/components/LookbookOverlays";

interface NoirHeaderProps {
  activeCategory: string | null;
  onSelectCategory: (category: string) => void;
  allProducts: GarmentProduct[];
  cart: CartItem[];
  wishlistIds: Set<string>;
  onUpdateCartQty: (
    productId: string,
    size: string,
    delta: number,
    color?: string,
  ) => void;
  onCheckout: () => void;
  onJumpToLook: (lookIndex: number) => void;
  onSelectProduct: (product: GarmentProduct) => void;
  onResetRunway: () => void;
}

const CATEGORIES = ["HOME", "COLLECTIONS", "ABOUT"];

export default function NoirHeader({
  activeCategory,
  onSelectCategory,
  allProducts,
  cart,
  wishlistIds,
  onUpdateCartQty,
  onCheckout,
  onJumpToLook,
  onSelectProduct,
  onResetRunway,
}: NoirHeaderProps) {
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState<null | "SEARCH" | "CART">(null);
  const [checkoutDone, setCheckoutDone] = useState(false);

  const searchBtnRef = useRef<HTMLButtonElement | null>(null);
  const searchBarRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const cartWrapRef = useRef<HTMLDivElement | null>(null);

  // Sliding tab underline refs & state
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const desktopTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const mobileTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [desktopIndicator, setDesktopIndicator] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });

  const [mobileIndicator, setMobileIndicator] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const syncIndicators = () => {
      const key = activeCategory || CATEGORIES[0];
      const dBtn = desktopTabRefs.current[key];
      if (dBtn && dBtn.offsetWidth > 0) {
        setDesktopIndicator({
          left: dBtn.offsetLeft,
          width: dBtn.offsetWidth,
          ready: true,
        });
      }
      const mBtn = mobileTabRefs.current[key];
      if (mBtn && mBtn.offsetWidth > 0) {
        setMobileIndicator({
          left: mBtn.offsetLeft,
          width: mBtn.offsetWidth,
          ready: true,
        });
      }
    };

    syncIndicators();
    document.fonts?.ready.then(syncIndicators);
    window.addEventListener("resize", syncIndicators);
    return () => window.removeEventListener("resize", syncIndicators);
  }, [activeCategory]);

  useEffect(() => {
    if (openMenu === "SEARCH") {
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [openMenu]);

  useEffect(() => {
    const onDocPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        openMenu === "SEARCH" &&
        searchBarRef.current &&
        !searchBarRef.current.contains(target) &&
        searchBtnRef.current &&
        !searchBtnRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
      if (
        openMenu === "CART" &&
        cartWrapRef.current &&
        !cartWrapRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
      }
    };

    document.addEventListener("mousedown", onDocPointerDown);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocPointerDown);
      window.removeEventListener("keydown", onEsc);
    };
  }, [openMenu]);

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.colorway.toLowerCase().includes(trimmed) ||
          `look 0${p.lookNumber}`.includes(trimmed) ||
          `look ${p.lookNumber}`.includes(trimmed),
      )
    : [];

  const wishlistCount = wishlistIds.size;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F3F4F7]/85 backdrop-blur-md shrink-0 select-text">
      {/* Desktop Single-Row Grid: Left Logo | Exact-Centered Categories | Right Utilities */}
      <div className="grid grid-cols-[auto_1fr] lg:grid-cols-[1fr_auto_1fr] items-center h-[66px] px-5 md:px-10 gap-4">
        {/* Left: Brand Logo Only */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onResetRunway}
            aria-label="NOIR Home"
            className="group flex items-center text-left cursor-pointer focus:outline-none"
            title="Return to Look 01"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/noir-monogram.png"
              alt="NOIR"
              className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        </div>

        {/* Center: Minimal Category Navigation (Desktop) with Sliding Indicator */}
        <nav
          ref={desktopNavRef}
          aria-label="Categories"
          className="relative hidden lg:flex items-center justify-center gap-10 h-full"
        >
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                ref={(el) => {
                  desktopTabRefs.current[category] = el;
                }}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`relative h-full flex items-center text-[10px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                  isSelected
                    ? "text-[#16171A]"
                    : "text-[#636873] hover:text-[#16171A]"
                }`}
              >
                {category}
              </button>
            );
          })}

          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(${desktopIndicator.left}px, 0, 0)`,
              width: `${desktopIndicator.width}px`,
              opacity: desktopIndicator.ready ? 1 : 0,
            }}
            className="pointer-events-none absolute left-0 bottom-0 h-[1.8px] rounded-full bg-[#16171A] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,width]"
          />
        </nav>

        {/* Right: 1. Search Button -> 2. Cart Popover -> 3. Profile Link Icon */}
        <div className="flex items-center justify-end gap-3.5 md:gap-4 text-[#16171A]">
          {/* 1. Search Icon Button (opens popup bar under header) */}
          <button
            ref={searchBtnRef}
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "SEARCH" ? null : "SEARCH"))
            }
            aria-label="Search looks and pieces"
            aria-expanded={openMenu === "SEARCH"}
            className={`relative p-1.5 transition-colors cursor-pointer ${
              openMenu === "SEARCH"
                ? "text-[#16171A]"
                : "text-[#16171A] hover:text-[#6E737D]"
            }`}
          >
            <Search className="w-[15.5px] h-[15.5px]" strokeWidth={1.55} />
          </button>

          {/* 2. Cart Button + Small Anchored Popover */}
          <div ref={cartWrapRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setCheckoutDone(false);
                setOpenMenu((prev) => (prev === "CART" ? null : "CART"));
              }}
              aria-label={`Shopping cart${cartCount > 0 ? ` (${cartCount})` : ""}`}
              className="relative p-1.5 text-[#16171A] hover:text-[#6E737D] transition-colors cursor-pointer"
            >
              <ShoppingBag
                className="w-[15.5px] h-[15.5px]"
                strokeWidth={1.55}
              />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#16171A] text-white text-[8.5px] font-semibold leading-none flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {openMenu === "CART" && (
              <div className="noir-popup-card absolute right-0 top-[calc(100%+10px)] w-[310px] sm:w-[350px] rounded-2xl bg-[#F4F5F8] border border-[#16171A]/12 shadow-[0_18px_44px_rgba(16,18,24,0.15)] p-4 z-50">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-bold tracking-[0.16em] text-[#16171A] uppercase">
                    BAG ({cartCount})
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    className="p-0.5 text-[#16171A]/60 hover:text-[#16171A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {cart.length === 0 ? (
                  <p className="py-6 text-center text-[10.5px] tracking-[0.1em] text-[#6E737F]">
                    {checkoutDone
                      ? "Order saved to your Profile Order History"
                      : "Your bag is empty"}
                  </p>
                ) : (
                  <>
                    <div className="max-h-[240px] overflow-y-auto space-y-2 pr-0.5">
                      {cart.map((item) => (
                        <div
                          key={`${item.product.id}-${item.size}-${item.color}`}
                          onClick={() => {
                            onSelectProduct(item.product);
                            setOpenMenu(null);
                          }}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-black/[0.035] transition-colors cursor-pointer"
                        >
                          <div className="w-12 h-12 rounded-lg bg-black/[0.03] p-1.5 flex items-center justify-center shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-[9.5px] font-bold tracking-[0.1em] text-[#16171A] uppercase truncate">
                              {item.product.name}
                            </p>
                            <p className="font-mono text-[10px] text-[#5F6470] mt-0.5 truncate">
                              {item.color} · {item.size} · Rs.{" "}
                              {item.product.price.toLocaleString()}
                            </p>
                          </div>
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1.5 shrink-0"
                          >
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
                              className="w-5 h-5 rounded-md border border-[#16171A]/20 hover:border-[#16171A] flex items-center justify-center text-[#16171A] cursor-pointer"
                            >
                              <Minus className="w-2.5 h-2.5" />
                            </button>
                            <span className="text-[10.5px] font-semibold min-w-[14px] text-center">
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
                              className="w-5 h-5 rounded-md border border-[#16171A]/20 hover:border-[#16171A] flex items-center justify-center text-[#16171A] cursor-pointer"
                            >
                              <Plus className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-2.5">
                      <div className="flex items-center justify-between text-[10.5px] font-semibold tracking-[0.12em] uppercase mb-2.5">
                        <span className="text-[#5F6470]">Subtotal</span>
                        <span className="text-[#16171A]">
                          Rs. {subtotal.toLocaleString()}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onCheckout();
                          setCheckoutDone(true);
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#16171A] text-white text-[9.5px] font-semibold tracking-[0.18em] uppercase hover:bg-[#2C2F37] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {checkoutDone ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> ORDER RESERVED
                          </>
                        ) : (
                          "CHECKOUT"
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 3. Profile Page Link Icon */}
          <Link
            href="/profile"
            onClick={() => setOpenMenu(null)}
            aria-label="Open profile and favourites"
            className="relative p-1.5 text-[#16171A] hover:text-[#6E737D] transition-colors cursor-pointer"
          >
            <User className="w-[15.5px] h-[15.5px]" strokeWidth={1.55} />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#16171A]" />
            )}
          </Link>
        </div>
      </div>

      {/* Mobile / Tablet Compact Category Strip (< lg) with Sliding Indicator */}
      <div
        ref={mobileNavRef}
        className="relative flex lg:hidden items-center justify-center gap-7 px-4 pb-3 overflow-x-auto no-scrollbar"
      >
        {CATEGORIES.map((category) => {
          const isSelected = activeCategory === category;
          return (
            <button
              key={category}
              ref={(el) => {
                mobileTabRefs.current[category] = el;
              }}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`relative text-[9.5px] font-semibold tracking-[0.17em] uppercase whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                isSelected
                  ? "text-[#16171A]"
                  : "text-[#636873] hover:text-[#16171A]"
              }`}
            >
              {category}
            </button>
          );
        })}

        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${mobileIndicator.left}px, 0, 0)`,
            width: `${mobileIndicator.width}px`,
            opacity: mobileIndicator.ready ? 1 : 0,
          }}
          className="pointer-events-none absolute left-0 bottom-1.5 h-[1.8px] rounded-full bg-[#16171A] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,width]"
        />
      </div>

      {/* Popup Search Bar Under Header */}
      {openMenu === "SEARCH" && (
        <div className="absolute inset-x-0 top-full px-5 md:px-10 pt-2 z-50 pointer-events-none">
          <div
            ref={searchBarRef}
            className="noir-popup-card pointer-events-auto w-full max-w-[460px] ml-auto rounded-2xl bg-[#F4F5F8] border border-[#16171A]/15 shadow-[0_18px_44px_rgba(16,18,24,0.14)] overflow-hidden"
          >
            <div className="flex items-center gap-2.5 px-4 h-[46px]">
              <Search
                className="w-[15px] h-[15px] text-[#16171A] shrink-0"
                strokeWidth={1.6}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search looks, pieces..."
                aria-label="Search garments and looks"
                className="w-full bg-transparent text-[12px] font-medium tracking-[0.04em] text-[#16171A] placeholder:text-[#6E737F] focus:outline-none"
              />
              <button
                type="button"
                aria-label={query ? "Clear search" : "Close search"}
                onClick={() => {
                  if (query) {
                    setQuery("");
                    searchInputRef.current?.focus();
                  } else {
                    setOpenMenu(null);
                  }
                }}
                className="p-1 text-[#16171A]/60 hover:text-[#16171A] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            </div>

            {trimmed.length > 0 && (
              <div className="border-t border-[#16171A]/10 max-h-[320px] overflow-y-auto p-1.5">
                {matches.length === 0 ? (
                  <p className="px-4 py-5 text-[9.5px] tracking-[0.14em] text-[#6E737F] uppercase text-center">
                    NO MATCHING PIECES
                  </p>
                ) : (
                  matches.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        onJumpToLook(prod.lookNumber - 1);
                        onSelectProduct(prod);
                        setOpenMenu(null);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-black/[0.04] text-left transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-lg bg-black/[0.03] p-1 flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-sans text-[9.5px] font-bold tracking-[0.11em] text-[#16171A] uppercase truncate">
                          {prod.name}
                        </p>
                        <p className="font-mono text-[9.5px] text-[#636873] mt-0.5">
                          Rs. {prod.price.toLocaleString()}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
