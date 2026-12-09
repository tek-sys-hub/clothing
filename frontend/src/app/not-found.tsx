import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "404 Not Found | NOIR Menswear",
  description: "The requested page could not be found in the NOIR archive.",
};

export default function NotFound() {
  return (
    <div className="h-dvh w-screen overflow-y-auto bg-[#F3F4F7] text-[#141518] flex flex-col justify-between select-text">
      {/* Top Minimal Brand Header */}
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
          ERROR 404
        </span>
      </header>

      {/* Main Editorial Centerpiece */}
      <main className="flex-1 flex items-center justify-center px-6 md:px-12 py-12">
        <div className="w-full max-w-[920px] grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-end">
          {/* Left: Oversized Architectural 404 Numeral */}
          <div className="md:col-span-6">
            <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#6E737F] uppercase mb-3">
              BAD REQUEST / NOT FOUND
            </p>
            <h1 className="font-sans text-[112px] sm:text-[148px] md:text-[176px] font-bold tracking-[-0.06em] text-[#111111] leading-[0.86] select-none">
              404
            </h1>
          </div>

          {/* Right: Editorial Message & Navigation Actions */}
          <div className="md:col-span-6 md:border-l md:border-[#111111]/12 md:pl-10 pb-2">
            <h2 className="font-sans text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#111111] uppercase leading-snug">
              Page outside the archive
            </h2>
            <p className="font-body text-[14px] leading-[1.68] text-[#4C515C] mt-3 max-w-[380px]">
              The route you requested could not be found or the request is no
              longer valid. Return to the main runway or explore the current
              collection.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Return Home</span>
              </Link>

              <Link
                href="/#collections"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#16171A]/20 text-[#16171A] hover:bg-[#16171A] hover:text-white hover:border-[#16171A] font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase transition-colors"
              >
                <span>Collection</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Minimal Hairline Footer */}
      <footer className="w-full px-6 md:px-12 py-4 border-t border-[#111111]/12 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#6E737F] uppercase shrink-0">
        <span>NOIR MENSWEAR</span>
        <span>STATUS 404</span>
      </footer>
    </div>
  );
}

