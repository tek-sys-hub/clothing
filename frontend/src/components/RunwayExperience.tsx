"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import NoirHeader from "@/components/NoirHeader";
import NoirPreloader from "@/components/NoirPreloader";
import ProductRail from "@/components/ProductRail";
import CollectionVideoSection from "@/components/CollectionVideoSection";
import BelowFoldSections from "@/components/BelowFoldSections";
import LookbookOverlays, { type CartItem } from "@/components/LookbookOverlays";
import {
  type GarmentProduct,
  type RunwayLook,
} from "@/data/lookbook";
import { sampleRunwayPose } from "@/lib/runwayMath";
import {
  createOrderRecord,
  saveCartItems,
  saveClientOrders,
  saveWishlistIds,
  submitOrderToBackend,
  useNoirCart,
  useNoirOrders,
  useNoirProfile,
  useNoirWishlist,
} from "@/lib/noirStore";
import {
  prependAdminOrder,
  useAdminLandingLooks,
  useAdminProducts,
  useAdminSeasonTitle,
} from "@/admin/adminStore";

const SCROLL_PER_LOOK_PX = 390;

export default function RunwayExperience() {
  const [activeLookIndex, setActiveLookIndex] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<string | null>("HOME");
  const [activeOverlay, setActiveOverlay] = useState<
    | null
    | "CART"
    | "WISHLIST"
    | "SEARCH"
    | "LOOKBOOK_GRID"
    | "BOOKNOIR"
    | "LOGIN"
    | "SIGNUP"
  >(null);
  const [selectedProduct, setSelectedProduct] = useState<GarmentProduct | null>(
    null,
  );
  const [shopLookTarget, setShopLookTarget] = useState<RunwayLook | null>(null);

  const cart = useNoirCart();
  const wishlistIds = useNoirWishlist();
  const orders = useNoirOrders();
  const clientProfile = useNoirProfile();
  const catalogProducts = useAdminProducts();
  const runwayLooks = useAdminLandingLooks();
  const seasonTitle = useAdminSeasonTitle();
  const totalLooks = runwayLooks.length;
  const maxLookIndex = Math.max(1, totalLooks - 1);
  const runwayScrollSpanPx = maxLookIndex * SCROLL_PER_LOOK_PX;
  const preferredSize = clientProfile?.preferredSize || null;
  const [cardHeight, setCardHeight] = useState<number>(310);

  const totalLooksRef = useRef<number>(totalLooks);
  const maxLookIndexRef = useRef<number>(maxLookIndex);
  const catalogCountRef = useRef<number>(catalogProducts.length);
  useEffect(() => {
    totalLooksRef.current = totalLooks;
    maxLookIndexRef.current = maxLookIndex;
    catalogCountRef.current = catalogProducts.length;
  }, [totalLooks, maxLookIndex, catalogProducts.length]);

  // Cursor state
  const [cursorVisible, setCursorVisible] = useState<boolean>(false);
  const [cursorStretched, setCursorStretched] = useState<boolean>(false);
  const [cursorHoverModel, setCursorHoverModel] = useState<boolean>(false);

  // DOM refs
  const scrollRootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const railContainerRef = useRef<HTMLDivElement | null>(null);
  const railTrackRef = useRef<HTMLDivElement | null>(null);
  const videoSectionRef = useRef<HTMLElement | null>(null);
  const videoHeadingRef = useRef<HTMLDivElement | null>(null);
  const videoSubRef = useRef<HTMLDivElement | null>(null);
  const collectionsRef = useRef<HTMLElement | null>(null);
  const aboutRef = useRef<HTMLElement | null>(null);
  const modelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorElRef = useRef<HTMLDivElement | null>(null);

  // 60fps animation state refs
  const currentProgressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const videoScrollTRef = useRef<number>(0);
  const cardHeightRef = useRef<number>(310);
  const railHeightRef = useRef<number>(640);
  const lastReportedLookRef = useRef<number>(0);

  // Pointer drag tracking
  const isPointerDownRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const startXRef = useRef<number>(0);
  const startYRef = useRef<number>(0);
  const lastXRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const clickedModelIndexRef = useRef<number | null>(null);
  const stretchPulseTimerRef = useRef<number | null>(null);

  // Cursor smooth coordinates
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 320, y: 260 });
  const renderedCursorRef = useRef<{ x: number; y: number }>({
    x: 320,
    y: 260,
  });

  // Measure right-rail height so ~2.07 cards fit in view and card 14 finishes flush at progress = 6
  useEffect(() => {
    const updateHeight = () => {
      const el = railContainerRef.current;
      if (!el) return;
      const h = el.clientHeight;
      if (h > 120) {
        railHeightRef.current = h;
        const computed = Math.max(210, Math.round(h / 2.07));
        cardHeightRef.current = computed;
        setCardHeight(computed);
      }
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    if (railContainerRef.current) {
      ro.observe(railContainerRef.current);
    }
    window.addEventListener("resize", updateHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  const triggerCapsulePulse = useCallback((durationMs = 340) => {
    if (stretchPulseTimerRef.current) {
      window.clearTimeout(stretchPulseTimerRef.current);
    }
    setCursorStretched(true);
    stretchPulseTimerRef.current = window.setTimeout(() => {
      if (!isPointerDownRef.current) {
        setCursorStretched(false);
      }
    }, durationMs);
  }, []);

  // Scroll container to exact look index [0..maxLookIndex] inside the pinned runway zone
  const glideToLook = useCallback(
    (lookIdx: number) => {
      const clamped = Math.max(0, Math.min(maxLookIndexRef.current, lookIdx));
      targetProgressRef.current = clamped;
      scrollRootRef.current?.scrollTo({
        top: clamped * SCROLL_PER_LOOK_PX,
        behavior: "smooth",
      });
      triggerCapsulePulse(340);
    },
    [triggerCapsulePulse],
  );

  // Sync native vertical scroll -> runway progress [0..maxLookIndex], then let page scroll naturally!
  const handleRootScroll = useCallback(() => {
    const scroller = scrollRootRef.current;
    if (!scroller) return;
    const y = scroller.scrollTop;

    if (!isPointerDownRef.current) {
      const p = Math.max(
        0,
        Math.min(maxLookIndexRef.current, y / SCROLL_PER_LOOK_PX),
      );
      targetProgressRef.current = p;
    }

    // Highlight HOME / COLLECTIONS / ABOUT accurately using viewport-relative bounds
    const scrollerRect = scroller.getBoundingClientRect();
    const triggerY = scrollerRect.top + scroller.clientHeight * 0.4;
    const collectionsRect = collectionsRef.current?.getBoundingClientRect();
    const aboutRect = aboutRef.current?.getBoundingClientRect();
    const nearBottom =
      y + scroller.clientHeight >= scroller.scrollHeight - 32;

    if (nearBottom || (aboutRect && aboutRect.top <= triggerY)) {
      setActiveCategory("ABOUT");
    } else if (collectionsRect && collectionsRect.top <= triggerY) {
      setActiveCategory("COLLECTIONS");
    } else {
      setActiveCategory("HOME");
    }
  }, []);

  // Keyboard navigation when inside the runway zone
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (activeOverlay || selectedProduct || shopLookTarget) return;
      const curY = scrollRootRef.current?.scrollTop ?? 0;
      if (curY > runwayScrollSpanPx + 80) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        glideToLook(Math.round(targetProgressRef.current) + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        glideToLook(Math.round(targetProgressRef.current) - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeOverlay,
    selectedProduct,
    shopLookTarget,
    glideToLook,
    runwayScrollSpanPx,
  ]);

  // Master 60fps animation loop
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const lerpRate = isPointerDownRef.current ? 0.2 : 0.14;
      let next = current + (target - current) * lerpRate;
      if (Math.abs(target - next) < 0.0004) {
        next = target;
      }
      currentProgressRef.current = next;

      // Update each runway model along the linear runway
      const count = totalLooksRef.current;
      const maxIdx = maxLookIndexRef.current;
      for (let i = 0; i < count; i++) {
        const el = modelRefs.current[i];
        if (!el) continue;

        const rel = i - next;
        const pose = sampleRunwayPose(rel);

        el.style.left = `${pose.xPct.toFixed(3)}%`;
        el.style.transform = `translate3d(-50%, ${pose.yPct.toFixed(
          3,
        )}%, 0) scale(${pose.scale.toFixed(4)})`;
        el.style.filter =
          pose.blurPx > 0.08 ? `blur(${pose.blurPx.toFixed(2)}px)` : "none";
        el.style.opacity = pose.opacity.toFixed(3);
        el.style.zIndex = String(Math.round(60 - rel * 10));
        el.style.pointerEvents =
          pose.opacity > 0.25 && rel >= -0.35 && rel <= 4.3 ? "auto" : "none";

        const shadowEl = shadowRefs.current[i];
        if (shadowEl) {
          shadowEl.style.opacity = pose.shadowOpacity.toFixed(3);
        }
      }

      // Update synchronized right product rail across garments (0 -> maxRailScroll)
      if (railTrackRef.current) {
        const totalCardsHeight = catalogCountRef.current * cardHeightRef.current;
        const maxRailScroll = Math.max(
          0,
          totalCardsHeight - railHeightRef.current,
        );
        const yPx = (next / maxIdx) * maxRailScroll;
        railTrackRef.current.style.transform = `translate3d(0, -${yPx.toFixed(
          2,
        )}px, 0)`;
      }

      const nearestIdx = Math.max(0, Math.min(maxIdx, Math.round(next)));
      if (nearestIdx !== lastReportedLookRef.current) {
        lastReportedLookRef.current = nearestIdx;
        setActiveLookIndex(nearestIdx);
      }

      // Smoothly track custom ring/capsule cursor
      if (cursorElRef.current) {
        const cx =
          renderedCursorRef.current.x +
          (pointerPosRef.current.x - renderedCursorRef.current.x) * 0.34;
        const cy =
          renderedCursorRef.current.y +
          (pointerPosRef.current.y - renderedCursorRef.current.y) * 0.34;
        renderedCursorRef.current = { x: cx, y: cy };
        cursorElRef.current.style.transform = `translate3d(${cx.toFixed(
          1,
        )}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      // Video text: slides in as the video enters, stays fully visible the whole time
      // the video fills the screen, then exits only when the video leaves the top edge.
      if (videoSectionRef.current && scrollRootRef.current) {
        const sRect = scrollRootRef.current.getBoundingClientRect();
        const vRect = videoSectionRef.current.getBoundingClientRect();
        const vh = sRect.height;
        const top = vRect.top - sRect.top;
        const bottom = vRect.bottom - sRect.top;

        let targetPhase = 0;
        if (top > vh * 0.15) {
          // Entering: video top moving from bottom of screen up to 15%
          targetPhase = -Math.min(1, (top - vh * 0.15) / (vh * 0.85));
        } else if (bottom < vh * 0.15) {
          // Exiting: only once nearly all of the video has scrolled past the top edge
          targetPhase = Math.min(1, (vh * 0.15 - bottom) / (vh * 0.85));
        }

        const smoothP =
          videoScrollTRef.current +
          (targetPhase - videoScrollTRef.current) * 0.18;
        videoScrollTRef.current = smoothP;

        const opacity = Math.max(0, Math.min(1, 1 - Math.abs(smoothP) * 1.3));
        const travelPx = smoothP * 480;

        if (videoHeadingRef.current) {
          videoHeadingRef.current.style.transform = `translate3d(${travelPx.toFixed(
            1
          )}px, 0, 0)`;
          videoHeadingRef.current.style.opacity = opacity.toFixed(3);
        }
        if (videoSubRef.current) {
          videoSubRef.current.style.transform = `translate3d(${(-travelPx).toFixed(
            1
          )}px, 0, 0)`;
          videoSubRef.current.style.opacity = opacity.toFixed(3);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Stage pointer handlers (desktop: drag right/left; mobile: natural vertical scroll, tap model to view look products)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const modelTarget = (e.target as HTMLElement).closest("[data-look-idx]");
    clickedModelIndexRef.current = modelTarget
      ? Number(modelTarget.getAttribute("data-look-idx"))
      : null;

    isPointerDownRef.current = true;
    dragMovedRef.current = false;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;

    // On touch devices, let native vertical scroll work without capturing the pointer
    if (e.pointerType === "mouse") {
      setCursorStretched(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect) {
      pointerPosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }

    if (!isPointerDownRef.current) {
      const hoveringQueued = Boolean(
        (e.target as HTMLElement).closest("[data-look-idx]"),
      );
      setCursorHoverModel(hoveringQueued);
      return;
    }

    const dxTotal = e.clientX - startXRef.current;
    const dyTotal = e.clientY - startYRef.current;
    if (Math.abs(dxTotal) > 8 || Math.abs(dyTotal) > 8) {
      dragMovedRef.current = true;
    }

    // On touch, allow natural page scrolling instead of horizontal drag hijacking
    if (e.pointerType !== "mouse") {
      return;
    }

    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    const stepDx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;

    const stageWidth = rect?.width || 900;
    const sensitivity = 3.2 / stageWidth;
    const deltaLooks = stepDx * sensitivity;

    const nextTarget = Math.max(
      0,
      Math.min(maxLookIndexRef.current, targetProgressRef.current + deltaLooks),
    );
    targetProgressRef.current = nextTarget;
    velocityRef.current = (deltaLooks / dt) * 16.67;

    // Keep scroll container synced with drag position so native scroll resumes seamlessly
    scrollRootRef.current?.scrollTo({
      top: nextTarget * SCROLL_PER_LOOK_PX,
      behavior: "instant",
    });
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const isMobileViewport =
      typeof window !== "undefined" && window.innerWidth < 768;

    if (!dragMovedRef.current) {
      if (isMobileViewport) {
        // On phone, tapping the runway look opens its products with prices
        setShopLookTarget(runwayLooks[activeLookIndex] || runwayLooks[0]);
      } else {
        const clickedIdx = clickedModelIndexRef.current;
        if (clickedIdx !== null && clickedIdx !== activeLookIndex) {
          glideToLook(clickedIdx);
        } else if (activeLookIndex < maxLookIndex) {
          glideToLook(activeLookIndex + 1);
        } else {
          // Already at final look: clicking advances gently down into Collections!
          collectionsRef.current?.scrollIntoView({ behavior: "smooth" });
          triggerCapsulePulse(300);
        }
      }
    } else if (e.pointerType === "mouse") {
      const projected = Math.max(
        0,
        Math.min(
          maxLookIndexRef.current,
          Math.round(targetProgressRef.current + velocityRef.current * 8.5),
        ),
      );
      glideToLook(projected);
      setCursorStretched(false);
    }

    clickedModelIndexRef.current = null;
  };

  // Cart & Wishlist handlers
  const handleAddToCart = useCallback(
    (product: GarmentProduct, size: string, color?: string) => {
      const chosenColor = color || product.colorway;
      const idx = cart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === chosenColor,
      );
      let next: CartItem[];
      if (idx >= 0) {
        next = [...cart];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
      } else {
        next = [...cart, { product, size, color: chosenColor, quantity: 1 }];
      }
      saveCartItems(next);
    },
    [cart],
  );

  const handleUpdateCartQty = useCallback(
    (productId: string, size: string, delta: number, color?: string) => {
      const next = cart
        .map((item) =>
          item.product.id === productId &&
          item.size === size &&
          (color === undefined || item.color === color)
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0);
      saveCartItems(next);
    },
    [cart],
  );

  const handleToggleWishlist = useCallback(
    (product: GarmentProduct) => {
      const next = new Set(wishlistIds);
      if (next.has(product.id)) {
        next.delete(product.id);
      } else {
        next.add(product.id);
      }
      saveWishlistIds(next);
    },
    [wishlistIds],
  );

  const handleCheckout = useCallback(() => {
    if (cart.length === 0) return;
    const total = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const itemsSnapshot = [...cart];
    saveCartItems([]);

    void (async () => {
      const savedOrder = await submitOrderToBackend({
        clientName: clientProfile?.name || "Guest Client",
        clientEmail: clientProfile?.email || "guest@noir.studio",
        shippingAddress: clientProfile?.address,
        total,
        items: itemsSnapshot,
      });
      const orderRecord =
        savedOrder || createOrderRecord(itemsSnapshot, total);
      saveClientOrders([orderRecord, ...orders]);
      prependAdminOrder(orderRecord);
    })();
  }, [cart, orders, clientProfile]);

  // Header navigation scrolls smoothly to HOME, COLLECTIONS, or ABOUT sections
  const handleSelectCategory = (category: string) => {
    setActiveCategory(category);
    setActiveOverlay(null);
    const scroller = scrollRootRef.current;
    if (!scroller) return;

    if (category === "HOME") {
      scroller.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const targetEl =
      category === "COLLECTIONS" ? collectionsRef.current : aboutRef.current;
    if (targetEl) {
      const scrollerRect = scroller.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const destinationTop =
        scroller.scrollTop + (targetRect.top - scrollerRect.top) - 48;
      scroller.scrollTo({
        top: Math.max(0, destinationTop),
        behavior: "smooth",
      });
    }
  };

  const activeLook = runwayLooks[activeLookIndex] || runwayLooks[0] || null;

  return (
    <div className="h-dvh w-screen overflow-hidden">
      <NoirPreloader />
      <div
        ref={scrollRootRef}
        onScroll={handleRootScroll}
        style={{ scrollbarWidth: "none" }}
        className="noir-unified-canvas h-full w-full overflow-y-auto overflow-x-hidden no-scrollbar"
      >
        {/* Sticky Single-Row Header */}
        <NoirHeader
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          allProducts={catalogProducts}
          cart={cart}
          wishlistIds={wishlistIds}
          onUpdateCartQty={handleUpdateCartQty}
          onCheckout={handleCheckout}
          onJumpToLook={glideToLook}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onResetRunway={() => {
            setActiveCategory("HOME");
            scrollRootRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />

        {/* Tall Sticky Track: Pins Runway Hero until all looks finish scrolling, then scrolls page! */}
        <div
          style={{
            height: `calc(100dvh - 66px + ${runwayScrollSpanPx}px)`,
          }}
          className="relative w-full"
        >
          <main className="sticky top-[94px] h-[calc(100dvh-94px)] lg:top-[66px] lg:h-[calc(100dvh-66px)] w-full flex flex-col md:flex-row overflow-hidden">
            {/* LEFT STAGE: 3D Depth-of-Field Runway */}
            <section
              ref={stageRef}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                  const rect = stageRef.current?.getBoundingClientRect();
                  if (rect) {
                    const pos = {
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    };
                    pointerPosRef.current = pos;
                    renderedCursorRef.current = pos;
                  }
                  setCursorVisible(true);
                }
              }}
              onPointerLeave={() => {
                setCursorVisible(false);
                if (!isPointerDownRef.current) {
                  setCursorStretched(false);
                  setCursorHoverModel(false);
                }
              }}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={() => {
                isPointerDownRef.current = false;
                dragMovedRef.current = false;
              }}
              className="relative flex-1 min-h-0 bg-transparent overflow-hidden touch-pan-y md:cursor-none"
            >
              {/* Fixed Top-Left Editorial Copy Block */}
              <div className="pointer-events-none absolute top-6 left-7 md:top-8 md:left-11 z-40 max-w-[360px] sm:max-w-[520px]">
                <h1 className="font-sans text-[24px] md:text-[31px] lg:text-[34px] font-bold tracking-[0.14em] text-[#141518] uppercase leading-tight sm:whitespace-nowrap">
                  {seasonTitle}
                </h1>
                <p className="font-body mt-3 text-[13px] md:text-[14.5px] font-normal leading-[1.68] tracking-[0.01em] text-[#4C515C] max-w-[420px] transition-opacity duration-300">
                  {activeLook?.editorialNote || ""}
                </p>
              </div>

              {/* 3D Diagonal Model Queue */}
              <div className="runway-stage-mask absolute inset-0 pointer-events-none">
                {runwayLooks.map((look, idx) => (
                  <div
                    key={look.id}
                    ref={(el) => {
                      modelRefs.current[idx] = el;
                    }}
                    data-look-idx={idx}
                    style={{
                      bottom: "4.5%",
                      height: "85%",
                      transformOrigin: "50% 100%",
                    }}
                    className="absolute will-change-[transform,filter,opacity,left] select-none"
                  >
                    {/* Grounded Elliptical Contact Shadow Beneath Footwear */}
                    <div
                      ref={(el) => {
                        shadowRefs.current[idx] = el;
                      }}
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[2px] w-[62%] h-[22px] rounded-full bg-[#1C2029] blur-[11px]"
                    />

                    {/* Transparent Model Cutout */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={look.modelImage}
                      alt={`NOIR Look 0${look.lookNumber} ${look.title}`}
                      draggable={false}
                      className="relative h-full w-auto max-w-none object-contain object-bottom select-none"
                    />
                  </div>
                ))}
              </div>

              {/* Mobile Tap-to-Shop Pill */}
              {activeLook && (
                <div className="md:hidden absolute bottom-5 left-1/2 -translate-x-1/2 z-40">
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShopLookTarget(activeLook);
                    }}
                    className="px-4 py-2 rounded-full bg-[#16171A]/90 backdrop-blur-sm text-white font-mono text-[9.5px] font-medium tracking-[0.16em] uppercase shadow-[0_8px_24px_rgba(16,18,24,0.18)] whitespace-nowrap cursor-pointer"
                  >
                    TAP TO SHOP
                  </button>
                </div>
              )}

              {/* Custom Morphing Ring -> Horizontal Capsule Cursor */}
              <div
                ref={cursorElRef}
                aria-hidden="true"
                style={{
                  width: cursorStretched
                    ? "56px"
                    : cursorHoverModel
                      ? "35px"
                      : "29px",
                  height: cursorStretched
                    ? "26px"
                    : cursorHoverModel
                      ? "35px"
                      : "29px",
                  opacity: cursorVisible ? 1 : 0,
                }}
                className="hidden md:block pointer-events-none absolute top-0 left-0 z-50 rounded-full border-[1.5px] border-[#1E2025] transition-[width,height,opacity] duration-200 ease-out will-change-transform"
              />
            </section>

            {/* RIGHT RAIL: Synchronized Vertical Garment Feed */}
            <ProductRail
              products={catalogProducts}
              railContainerRef={railContainerRef}
              railTrackRef={railTrackRef}
              cardHeight={cardHeight}
              wishlistIds={wishlistIds}
              preferredSize={preferredSize}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onSelectProduct={(product) => setSelectedProduct(product)}
            />
          </main>
        </div>

        {/* Raw Collection Film Section (Before Collection Grid) */}
        <CollectionVideoSection
          sectionRef={videoSectionRef}
          leftToRightRef={videoHeadingRef}
          rightToLeftRef={videoSubRef}
        />

        {/* Below-the-Fold Page Sections (Collections & About) */}
        <BelowFoldSections
          collectionsRef={collectionsRef}
          aboutRef={aboutRef}
          products={catalogProducts}
          wishlistIds={wishlistIds}
          preferredSize={preferredSize}
          onToggleWishlist={handleToggleWishlist}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onScrollToTop={() =>
            scrollRootRef.current?.scrollTo({ top: 0, behavior: "smooth" })
          }
        />

        {/* Centered Product Popup & Account Modal */}
        <LookbookOverlays
          looks={runwayLooks}
          allProducts={catalogProducts}
          activeOverlay={activeOverlay}
          selectedProduct={selectedProduct}
          shopLookTarget={shopLookTarget}
          cart={cart}
          wishlistIds={wishlistIds}
          preferredSize={preferredSize}
          onCloseAll={() => {
            setActiveOverlay(null);
            setSelectedProduct(null);
            setShopLookTarget(null);
          }}
          onAddToCart={handleAddToCart}
          onUpdateCartQty={handleUpdateCartQty}
          onToggleWishlist={handleToggleWishlist}
          onJumpToLook={glideToLook}
          onSelectProduct={(product) => {
            setShopLookTarget(null);
            setSelectedProduct(product);
          }}
        />
      </div>
    </div>
  );
}
