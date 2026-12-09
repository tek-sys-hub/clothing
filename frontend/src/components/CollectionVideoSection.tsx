"use client";

import React from "react";
import { useAdminVideoConfig } from "@/admin/adminStore";
import { isSafeMediaUrl } from "@/lib/sanitize";

interface CollectionVideoSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  leftToRightRef: React.RefObject<HTMLDivElement | null>;
  rightToLeftRef: React.RefObject<HTMLDivElement | null>;
}

export default function CollectionVideoSection({
  sectionRef,
  leftToRightRef,
  rightToLeftRef,
}: CollectionVideoSectionProps) {
  const video = useAdminVideoConfig();

  return (
    <section className="relative w-full pt-14 md:pt-20 pb-10 select-text">
      <div
        ref={sectionRef as React.RefObject<HTMLDivElement | null>}
        className="relative w-full h-[95vh] md:h-[118vh] overflow-clip bg-[#141518]"
      >
        {/* Full-Width Edge-to-Edge Raw Collection Video */}
        {isSafeMediaUrl(video.videoSrc) && (
          <video
            key={video.videoSrc}
            src={video.videoSrc}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        )}

        {/* Editorial Gradient Scrim for Crisp Typography Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/70 via-black/30 to-black/10"
        />

        {/* Sticky Text Layer: stays pinned in view while scrolling through the video */}
        <div className="pointer-events-none sticky top-[66px] z-10 h-[calc(100dvh-66px)] flex flex-col items-end justify-center text-right px-6 md:px-14">
          {/* Layer 1: Enters from Left, Exits to Right */}
          <div
            ref={leftToRightRef}
            className="will-change-[transform,opacity]"
            style={{ transform: "translate3d(-480px, 0, 0)", opacity: 0 }}
          >
            <p className="font-mono text-[11px] md:text-[12px] font-medium tracking-[0.24em] text-white/80 uppercase mb-3">
              {video.eyebrow}
            </p>
            <h2 className="font-sans text-[34px] sm:text-[50px] md:text-[66px] font-bold tracking-[0.16em] text-white uppercase leading-none">
              {video.headingLine1}
            </h2>
          </div>

          {/* Layer 2: Enters from Right, Exits to Left */}
          <div
            ref={rightToLeftRef}
            className="mt-2 md:mt-3 flex flex-col items-end will-change-[transform,opacity]"
            style={{ transform: "translate3d(480px, 0, 0)", opacity: 0 }}
          >
            <h2 className="font-body text-[34px] sm:text-[50px] md:text-[66px] font-light tracking-[0.18em] text-white uppercase leading-none">
              {video.headingLine2}
            </h2>
            <p className="font-body mt-5 max-w-[540px] text-[14px] md:text-[16px] leading-[1.7] text-white/85">
              {video.subtext}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
