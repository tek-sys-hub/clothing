"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: GlobalErrorProps) {
  return (
    <div className="h-dvh w-screen overflow-y-auto bg-[#F3F4F7] text-[#141518] flex flex-col justify-between select-text">
      <header className="w-full h-[64px] px-6 md:px-12 border-b border-[#111111]/12 flex items-center justify-between shrink-0">
        <Link href="/" className="inline-flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/noir-full.png"
            alt="NOIR"
            className="h-8 md:h-9 w-auto object-contain"
          />
        </Link>
        <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5C616D] uppercase">
          SERVICE NOTICE
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 md:px-12 py-12">
        <div className="w-full max-w-[680px]">
          <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#6E737F] uppercase mb-3">
            UNEXPECTED ERROR
          </p>
          <h1 className="font-sans text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] text-[#111111] uppercase leading-tight">
            Something went wrong
          </h1>
          <p className="font-body text-[14px] leading-[1.68] text-[#4C515C] mt-3 max-w-[460px]">
            We could not complete your request right now. Please try again or
            return to the main runway.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Try Again</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#16171A]/20 text-[#16171A] hover:bg-[#16171A] hover:text-white hover:border-[#16171A] font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="w-full px-6 md:px-12 py-4 border-t border-[#111111]/12 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#6E737F] uppercase shrink-0">
        <span>NOIR MENSWEAR</span>
        <span>PROTECTED RESPONSE</span>
      </footer>
    </div>
  );
}

