"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { isValidEmail } from "@/lib/sanitize";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError("Please enter a valid studio email address.");
      return;
    }
    if (!password) {
      setError("Please enter your studio password.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          remember,
          ...(mfaRequired && totpCode ? { totpCode } : {}),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        mfaRequired?: boolean;
      };

      if (!res.ok) {
        if (data.mfaRequired) {
          setMfaRequired(true);
        }
        setError(data.error || "Invalid studio email or password.");
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="h-dvh w-screen overflow-y-auto bg-[#F3F4F7] text-[#141518] grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] select-text">
      {/* Left Editorial Monochrome Panel (Desktop) */}
      <aside className="hidden lg:flex relative flex-col justify-between p-12 bg-[#111215] text-white overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/profile/auth-model.jpg"
          alt="NOIR Studio Editorial"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-top opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0E11] via-[#0D0E11]/55 to-[#0D0E11]/35"
        />

        <div className="relative z-10 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/noir-full.png"
            alt="NOIR"
            className="h-9 w-auto object-contain invert brightness-200"
          />
          <span className="h-5 w-px bg-white/25" />
          <span className="font-mono text-[10px] font-semibold tracking-[0.22em] text-white/75 uppercase">
            ADMIN STUDIO
          </span>
        </div>

        <div className="relative z-10 max-w-[440px]">
          <p className="font-mono text-[10px] tracking-[0.22em] text-white/65 uppercase mb-3">
            RESTRICTED ACCESS
          </p>
          <h1 className="font-sans text-[38px] font-bold tracking-[-0.02em] leading-[1.08] uppercase">
            ATELIER CONTROL ROOM
          </h1>
          <p className="font-body text-[14px] leading-[1.65] text-white/75 mt-4">
            Sign in with your authorized studio credentials to manage runway
            looks, catalog pieces, client orders, and site content.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/15 font-mono text-[10px] tracking-[0.16em] text-white/55 uppercase">
          <span>NOIR MENSWEAR</span>
          <span>ENCRYPTED SESSION</span>
        </div>
      </aside>

      {/* Right Sign-In Form */}
      <main className="flex flex-col justify-center px-6 sm:px-12 md:px-16 py-12">
        <div className="w-full max-w-[400px] mx-auto">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-3.5 mb-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/noir-full.png"
              alt="NOIR"
              className="h-8 w-auto object-contain"
            />
            <span className="h-5 w-px bg-[#111111]/15" />
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5C616D] uppercase">
              ADMIN STUDIO
            </span>
          </div>

          <div className="mb-8">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#6E737F] uppercase">
              STUDIO AUTHENTICATION
            </p>
            <h2 className="font-sans text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#111111] mt-1 leading-tight">
              Admin Sign In
            </h2>
            <p className="font-body text-[13px] text-[#5C616D] mt-1.5">
              Enter your studio email and password to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5"
              >
                STUDIO EMAIL
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="admin@noir.studio"
                  className="w-full rounded-xl bg-transparent border border-[#16171A]/20 pl-10 pr-4 py-3 text-[13.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5"
              >
                PASSWORD
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter studio password"
                  className="w-full rounded-xl bg-transparent border border-[#16171A]/20 pl-10 pr-11 py-3 text-[13.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6E737F] hover:text-[#111111] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>

            {mfaRequired && (
              <div>
                <label
                  htmlFor="admin-totp"
                  className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5"
                >
                  AUTHENTICATOR CODE (6 DIGITS)
                </label>
                <input
                  id="admin-totp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => {
                    setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (error) setError(null);
                  }}
                  placeholder="000000"
                  className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-4 py-3 text-[15px] font-mono tracking-[0.3em] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none transition-colors"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-[#16171A]/30 accent-[#16171A] cursor-pointer"
                />
                <span className="font-body text-[12.5px] text-[#4C515C]">
                  Keep me signed in for 7 days
                </span>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-[#7F2323] text-white px-4 py-2.5 font-body text-[12.5px] font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#16171A] text-white font-sans text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#2C2F37] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{submitting ? "Verifying..." : "Enter Studio"}</span>
              {!submitting && <ArrowRight className="w-4 h-4" strokeWidth={1.8} />}
            </button>

            <div className="pt-2 border-t border-[#16171A]/10 flex items-center justify-between gap-3">
              <p className="font-mono text-[10px] tracking-[0.08em] text-[#6E737F]">
                DEMO: admin@noir.studio / noir2026
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@noir.studio");
                  setPassword("noir2026");
                  setError(null);
                }}
                className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#111111] underline underline-offset-4 hover:opacity-70 cursor-pointer shrink-0"
              >
                Auto-fill
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

