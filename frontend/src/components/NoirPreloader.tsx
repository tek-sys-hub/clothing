"use client";

import React, { useEffect, useRef, useState } from "react";
import { refreshPublicStore } from "@/admin/adminStore";

type PreloaderPhase = "loading" | "ready" | "exiting" | "done";

const BRAND_ASSETS = [
  "/brand/noir-full.png",
  "/brand/noir-monogram.png",
  "/profile/hero-banner.jpg",
  "/profile/promo-banner.jpg",
  "/profile/auth-model.jpg",
];
const MIN_DISPLAY_MS = 650;
const SAFETY_TIMEOUT_MS = 5500;

export default function NoirPreloader() {
  const totalAssets = BRAND_ASSETS.length + 2; // brand images + web fonts + backend catalog hydration

  const [displayProgress, setDisplayProgress] = useState(0);
  const [phase, setPhase] = useState<PreloaderPhase>("loading");

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const startedAtRef = useRef<number>(0);
  const finishTriggeredRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let completed = 0;
    startedAtRef.current = performance.now();

    const markOneDone = () => {
      if (cancelled) return;
      completed = Math.min(totalAssets, completed + 1);
      targetProgressRef.current = (completed / totalAssets) * 100;
    };

    // 1. Wait for web fonts
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(markOneDone).catch(markOneDone);
    } else {
      markOneDone();
    }

    // 2. Hydrate live catalog, runway looks, and content from backend
    refreshPublicStore().then(markOneDone).catch(markOneDone);

    // 3. Preload and decode brand marks
    const preloaders: HTMLImageElement[] = BRAND_ASSETS.map((src) => {
      const img = new window.Image();
      img.decoding = "async";

      const settle = () => {
        if (typeof img.decode === "function") {
          img.decode().catch(() => undefined).finally(markOneDone);
        } else {
          markOneDone();
        }
      };

      img.onload = settle;
      img.onerror = markOneDone;
      img.src = src;

      if (img.complete) {
        // Already cached
        img.onload = null;
        img.onerror = null;
        settle();
      }

      return img;
    });

    // 3. Safety cap so a slow asset never traps the visitor
    const safetyTimer = window.setTimeout(() => {
      if (cancelled) return;
      targetProgressRef.current = 100;
    }, SAFETY_TIMEOUT_MS);

    // 4. Smooth 60fps progress counter and exit sequence
    let rafId = 0;
    let readyTimer: number | null = null;
    let doneTimer: number | null = null;

    const tick = () => {
      if (cancelled) return;

      const elapsed = performance.now() - startedAtRef.current;
      const minTimeFactor = Math.min(1, elapsed / MIN_DISPLAY_MS);
      const effectiveTarget = Math.min(
        targetProgressRef.current,
        targetProgressRef.current >= 100
          ? 100 * minTimeFactor
          : targetProgressRef.current,
      );

      const current = currentProgressRef.current;
      const diff = effectiveTarget - current;
      const next =
        Math.abs(diff) < 0.25 ? effectiveTarget : current + diff * 0.16;

      currentProgressRef.current = next;
      const rounded = Math.min(100, Math.round(next));
      setDisplayProgress(rounded);

      if (
        !finishTriggeredRef.current &&
        targetProgressRef.current >= 100 &&
        elapsed >= MIN_DISPLAY_MS &&
        rounded >= 100
      ) {
        finishTriggeredRef.current = true;
        setPhase("ready");

        readyTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase("exiting");
          doneTimer = window.setTimeout(() => {
            if (!cancelled) {
              setPhase("done");
            }
          }, 760);
        }, 220);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      if (readyTimer) window.clearTimeout(readyTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
      window.cancelAnimationFrame(rafId);
      preloaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [totalAssets]);

  if (phase === "done") return null;

  const isExiting = phase === "exiting";
  const paddedPercent = String(displayProgress).padStart(2, "0");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${displayProgress}%`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F3F4F7] text-[#111111] px-6 select-none transition-transform duration-[720ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
        isExiting ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      <div
        className={`flex flex-col items-center justify-center transition-opacity duration-300 ${
          isExiting ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/noir-full.png"
          alt="NOIR"
          className="h-9 md:h-11 w-auto object-contain"
        />

        <span className="mt-6 font-mono text-[12px] md:text-[13px] font-semibold tracking-[0.2em] text-[#111111] tabular-nums">
          {paddedPercent}%
        </span>
      </div>
    </div>
  );
}

