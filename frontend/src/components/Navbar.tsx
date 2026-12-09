"use client";

import React from "react";

export default function Navbar() {
  return (
    <nav
      className="fixed top-6 left-1/2 -translate-x-1/2 z-50"
      aria-label="Main navigation"
    >
      <div
        className="inline-flex items-center gap-4 px-5 py-2 rounded-full bg-[#EAE7DF]/90 backdrop-blur-md border border-[#111111]1a"
      >
        <span className="font-sans text-[13px] md:text-[15px] font-bold tracking-[-0.02em] text-[#111111] uppercase">
          NOIR
        </span>
        <span
          className="flex-1 px-2 border-l border-[#111111]10 text-center"
        >
          <span className="font-mono text-[10px] md:text-[11px] font-medium tracking-[0.18em] text-[#111111] uppercase">
            ABOUT / MANIFESTO
          </span>
        </span>
        <button
          type="button"
          className="h-5 w-px border border-[#111111]10"
          aria-hidden="true"
        />
        <button
          type="button"
          className="relative flex flex-col items-center gap-0.5 px-2 text-[#111111] hover:opacity-70 transition-opacity"
          aria-label="Menu"
        >
          <span className="w-4 h-[1px] bg-[#111111] rounded-sm" />
          <span className="w-4 h-[1px] bg-[#111111] rounded-sm" />
        </button>
      </div>
    </nav>
  );
}
