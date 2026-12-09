"use client";

import React from "react";
import type { NoirChapter } from "@/data/noirAbout";
import { useAdminAboutContent } from "@/admin/adminStore";

interface AboutStackSectionProps {
  chapters?: NoirChapter[];
  intro?: string;
}

export default function AboutStackSection({
  chapters,
  intro,
}: AboutStackSectionProps) {
  const aboutContent = useAdminAboutContent();
  const activeChapters = chapters ?? aboutContent.chapters;
  const activeIntro = intro ?? aboutContent.intro;

  return (
    <div className="w-full bg-[#F3F4F7] text-[#111111]">
      {/* Editorial Lead-In Statement */}
      <div className="px-6 md:px-10 pt-20 md:pt-28 pb-16 md:pb-24">
        <p className="font-body text-[20px] sm:text-[24px] md:text-[28px] font-normal leading-[1.35] tracking-[-0.015em] text-[#16171A] max-w-[640px]">
          {activeIntro}
        </p>
      </div>

      {/* Sticky Stacking Numbered Rows */}
      <div className="relative [--about-base:94px] lg:[--about-base:66px] [--about-step:58px] sm:[--about-step:66px] md:[--about-step:78px]">
        {activeChapters.map((chapter, index) => {
          const isLast = index === activeChapters.length - 1;

          return (
            <article
              key={chapter.id}
              id={`chapter-${chapter.number}`}
              style={{
                top: `calc(var(--about-base) + ${index} * var(--about-step))`,
                zIndex: 10 + index,
              }}
              className={`sticky w-full bg-[#F3F4F7] border-t border-[#111111]/20 px-6 md:px-10 pt-4 md:pt-5 ${
                isLast
                  ? "min-h-[380px] md:min-h-[440px] pb-24 md:pb-32"
                  : "min-h-[360px] md:min-h-[430px] pb-20 md:pb-28"
              }`}
            >
              <div className="grid grid-cols-12 gap-x-4 md:gap-x-6 gap-y-6 items-start">
                {/* Cols 1-2: Bold Index Number */}
                <div className="col-span-3 md:col-span-2">
                  <span className="font-sans text-[34px] sm:text-[42px] md:text-[52px] font-bold tracking-[-0.04em] text-[#111111] leading-none block">
                    {chapter.number}
                  </span>
                </div>

                {/* Cols 3-8: Title + Bracketed Eyebrow + Clean List */}
                <div className="col-span-9 md:col-span-6 flex flex-col">
                  <h3 className="font-sans text-[34px] sm:text-[42px] md:text-[52px] font-bold tracking-[-0.03em] text-[#111111] uppercase leading-none">
                    {chapter.title}
                  </h3>

                  <div className="mt-12 md:mt-20">
                    <p className="font-mono text-[9.5px] md:text-[10px] font-medium tracking-[0.14em] text-[#6E737F] uppercase mb-3.5 md:mb-4">
                      {chapter.eyebrow}
                    </p>
                    <ul className="space-y-1 md:space-y-1.5">
                      {chapter.items.map((item) => (
                        <li
                          key={item}
                          className="font-body text-[15px] md:text-[17px] font-medium leading-[1.45] text-[#16171A]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Cols 9-12: Right Editorial Description */}
                <div className="col-span-12 md:col-span-4 md:pt-1">
                  <p className="font-body text-[13.5px] md:text-[14.5px] leading-[1.6] text-[#2C2F37] max-w-[380px]">
                    {chapter.copy}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
