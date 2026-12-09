"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Globe, Mail, Phone } from "lucide-react";

interface NoirFooterProps {
  onScrollToTop: () => void;
  onSelectCollectionFilter?: (
    filter: "ALL" | "OUTERWEAR" | "TOPS" | "TROUSERS" | "KNITWEAR",
  ) => void;
}

const REGIONS = [
  "English (USD)",
  "English (NPR)",
  "Français (EUR)",
  "日本語 (JPY)",
] as const;

export default function NoirFooter({
  onScrollToTop,
  onSelectCollectionFilter,
}: NoirFooterProps) {
  const [region, setRegion] = useState<(typeof REGIONS)[number]>(REGIONS[0]);
  const [regionOpen, setRegionOpen] = useState(false);
  const regionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (regionRef.current && !regionRef.current.contains(e.target as Node)) {
        setRegionOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFilterJump = (
    filter: "ALL" | "OUTERWEAR" | "TOPS" | "TROUSERS" | "KNITWEAR",
  ) => {
    onSelectCollectionFilter?.(filter);
    scrollToId("collections");
  };

  const linkClass =
    "font-body text-[13px] leading-[1.4] text-[#4C515C] hover:text-[#111111] transition-colors text-left cursor-pointer";

  return (
    <footer className="relative z-20 w-full bg-[#F3F4F7] text-[#111111] border-t border-[#111111]/12">
      {/* Main Footer Body */}
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-14 md:pt-16 pb-14 md:pb-16">
        {/* Top Centered Brand Wordmark */}
        <div className="flex justify-center mb-12 md:mb-14">
          <button
            type="button"
            onClick={onScrollToTop}
            aria-label="Back to top"
            className="cursor-pointer transition-opacity hover:opacity-75 focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/noir-full.png"
              alt="NOIR"
              className="h-11 md:h-14 w-auto object-contain"
            />
          </button>
        </div>

        {/* Multi-Column Links (Left) + Region, Editorial Blurb & Socials (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-8">
          {/* Left 3 Link Columns */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10">
            {/* Column 1: Collection + Atelier */}
            <div>
              <h4 className="font-sans text-[15px] font-bold tracking-[-0.01em] text-[#111111] mb-4">
                Collection
              </h4>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleFilterJump("ALL")}
                  className={linkClass}
                >
                  All Pieces
                </button>
                <button
                  type="button"
                  onClick={() => handleFilterJump("OUTERWEAR")}
                  className={linkClass}
                >
                  Outerwear
                </button>
                <button
                  type="button"
                  onClick={() => handleFilterJump("TOPS")}
                  className={linkClass}
                >
                  Tops &amp; Knitwear
                </button>
                <button
                  type="button"
                  onClick={() => handleFilterJump("TROUSERS")}
                  className={linkClass}
                >
                  Trousers
                </button>
              </div>

              <h4 className="font-sans text-[15px] font-bold tracking-[-0.01em] text-[#111111] mt-8 mb-4">
                Atelier
              </h4>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => scrollToId("chapter-01")}
                  className={linkClass}
                >
                  Our Ethos
                </button>
                <div className="mt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToId("chapter-02")}
                    className={linkClass}
                  >
                    Craftsmanship
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId("chapter-03")}
                    className={linkClass}
                  >
                    Raw Textiles
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId("chapter-04")}
                    className={linkClass}
                  >
                    Core Archive
                  </button>
                </div>
              </div>
            </div>

            {/* Column 2: Services */}
            <div>
              <h4 className="font-sans text-[15px] font-bold tracking-[-0.01em] text-[#111111] mb-4">
                Services
              </h4>
              <div className="flex flex-col gap-2">
                <button type="button" className={linkClass}>
                  Private Fittings
                </button>

                <div className="mt-2.5 flex flex-col gap-2">
                  <button type="button" className={linkClass}>
                    Shipping &amp; Returns
                  </button>
                  <button type="button" className={linkClass}>
                    Size Guide
                  </button>
                  <button type="button" className={linkClass}>
                    Garment Care
                  </button>
                  <button type="button" className={linkClass}>
                    Lifetime Repair
                  </button>
                </div>

                <div className="mt-2.5 flex flex-col gap-2">
                  <button type="button" className={linkClass}>
                    Track an Order
                  </button>
                </div>

                <div className="mt-2.5 flex flex-col gap-2">
                  <button type="button" className={linkClass}>
                    Find a Stockist
                  </button>
                  <button type="button" className={linkClass}>
                    Wholesale Inquiries
                  </button>
                </div>
              </div>
            </div>

            {/* Column 3: About us */}
            <div className="col-span-2 sm:col-span-1">
              <h4 className="font-sans text-[15px] font-bold tracking-[-0.01em] text-[#111111] mb-4">
                About us
              </h4>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => scrollToId("about")}
                  className={linkClass}
                >
                  Our Studio
                </button>
                <button type="button" className={linkClass}>
                  Brand Assets
                </button>
                <button type="button" className={linkClass}>
                  Contact us
                </button>
                <button type="button" className={linkClass}>
                  Careers
                </button>

                <div className="mt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={onScrollToTop}
                    className={linkClass}
                  >
                    Runway AW26
                  </button>
                  <button type="button" className={linkClass}>
                    The Journal
                  </button>
                  <button type="button" className={linkClass}>
                    Mill Provenance
                  </button>
                  <button type="button" className={linkClass}>
                    Client Stories
                  </button>
                </div>

                <div className="mt-2.5 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-[13px] text-[#4C515C]">
                    <button type="button" className={linkClass}>
                      Legal
                    </button>
                    <span className="text-[#8A8F99]">•</span>
                    <button type="button" className={linkClass}>
                      Privacy
                    </button>
                  </div>
                  <button type="button" className={linkClass}>
                    Cookie Settings
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Language Selector, Divider, Brand Blurb & Social Row */}
          <div className="lg:col-span-5 lg:col-start-8 flex flex-col">
            {/* Language / Region Selector */}
            <div ref={regionRef} className="relative w-fit">
              <button
                type="button"
                onClick={() => setRegionOpen((prev) => !prev)}
                className="flex items-center gap-2 font-body text-[13px] text-[#16171A] hover:text-[#111111] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#4C515C]" strokeWidth={1.6} />
                <span>{region}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#6E737F] transition-transform duration-200 ${
                    regionOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.7}
                />
              </button>

              {regionOpen && (
                <div className="absolute left-0 top-[calc(100%+8px)] min-w-[165px] rounded-xl bg-[#F3F4F7] border border-[#111111]/15 shadow-[0_12px_28px_rgba(16,18,24,0.1)] py-1.5 z-30">
                  {REGIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setRegion(item);
                        setRegionOpen(false);
                      }}
                      className={`w-full px-3.5 py-1.5 text-left font-body text-[12.5px] transition-colors cursor-pointer ${
                        region === item
                          ? "text-[#111111] font-medium bg-black/[0.04]"
                          : "text-[#4C515C] hover:bg-black/[0.03] hover:text-[#111111]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Subtle Horizontal Divider */}
            <div className="w-full h-px bg-[#111111]/12 my-5" />

            {/* Two-Paragraph Brand Summary */}
            <div className="space-y-4 font-body text-[13px] leading-[1.65] text-[#4C515C]">
              <p>
                NOIR is an architectural menswear studio dedicated to monochrome
                silhouettes, heavyweight natural fibers, and seasonless uniform
                design crafted in numbered small-batch runs.
              </p>
              <p>
                Every garment is engineered for permanence, balancing clean
                proportion, traceable mill provenance, and lifetime atelier
                repair.
              </p>
            </div>

            {/* Social & Contact Icon Row */}
            <div className="mt-7 flex items-center gap-5 text-[#4C515C]">
              {/* Instagram */}
              <button
                type="button"
                aria-label="Instagram"
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                <svg
                  className="w-[15px] h-[15px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </button>

              {/* X / Twitter */}
              <button
                type="button"
                aria-label="X"
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                <svg
                  className="w-[14px] h-[14px]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>

              {/* Pinterest */}
              <button
                type="button"
                aria-label="Pinterest"
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                <svg
                  className="w-[15px] h-[15px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 20l4-9" />
                  <path d="M10.7 14c.437 1.263 1.43 2 2.55 2 2.071 0 3.75-1.554 3.75-4a5 5 0 1 0-9.7 1.7" />
                </svg>
              </button>

              {/* TikTok */}
              <button
                type="button"
                aria-label="TikTok"
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                <svg
                  className="w-[14px] h-[14px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </button>

              {/* Phone */}
              <button
                type="button"
                aria-label="Call Studio"
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                <Phone className="w-[14px] h-[14px]" strokeWidth={1.7} />
              </button>

              {/* Email */}
              <button
                type="button"
                aria-label="Email Studio"
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                <Mail className="w-[15px] h-[15px]" strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Centered Strip (Matches Reference Bottom Bar, Kept in Noir's Light Palette) */}
      <div className="w-full bg-[#E9EBEF] border-t border-[#111111]/8 py-4 px-6">
        <div className="flex items-center justify-center gap-2 font-body text-[12px] text-[#5C616D]">
          <span>© 2026</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/noir-full.png"
            alt="NOIR"
            className="h-4 w-auto object-contain opacity-90"
          />
          <span>· Designed with intent.</span>
        </div>
      </div>
    </footer>
  );
}

