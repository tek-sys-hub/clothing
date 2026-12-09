"use client";

import React from "react";

export default function FloatingChrome() {
  return (
    <>
      {/* Top Right */}
      <div className="fixed top-6 right-6 z-50 flex flex-col items-end gap-2">
        <div className="flex flex-col items-end gap-1">
          <a
            href="/lookbook"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white text-[10px] md:text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#111111]/90 transition-colors"
          >
            LOOKBOOK 04
            <span className="w-0.5 h-[10px] bg-white rounded-full" />
          </a>
          <a
            href="#chapter-02"
            className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#6E737F] uppercase hover:text-[#111111] transition-colors"
          >
            NEXT CHAPTER ↓
          </a>
        </div>
        <div className="w-16 h-16 bg-[#EAE7DF] border border-[#111111]10 rounded-lg overflow-hidden shadow-md">
          <img
            src="/brand/noir-monogram.png"
            alt="Editorial thumbnail"
            className="w-full h-full object-cover object-center grayscale hover:grayscale-0 transition-all duration-500"
          />
        </div>
      </div>

      {/* Bottom Right */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 text-right">
        <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#8A8F99] uppercase">
          JP / EN
        </span>
        <button
          type="button"
          className="w-1.5 h-1.5 rounded-full bg-[#111111]/40"
          aria-label="Language toggle"
        />
      </div>
    </>
  );
}
