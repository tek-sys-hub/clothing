"use client";

import React, { useState } from "react";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  User,
  Phone,
} from "lucide-react";
import { saveClientProfile, type NoirClientProfile } from "@/lib/noirStore";
import {
  isStrongPassword,
  isValidEmail,
  isValidPhone,
  sanitizeInputText,
} from "@/lib/sanitize";

interface NoirAuthModalProps {
  mode: "LOGIN" | "SIGNUP";
  onChangeMode: (mode: "LOGIN" | "SIGNUP") => void;
  onClose: () => void;
}

export default function NoirAuthModal({
  mode,
  onChangeMode,
  onClose,
}: NoirAuthModalProps) {
  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotSent, setForgotSent] = useState(false);

  // Sign Up state
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPhone, setSignUpPhone] = useState("");
  const [signUpSize, setSignUpSize] = useState("M");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  const isSignUp = mode === "SIGNUP";

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackName =
      loginEmail.split("@")[0]?.replace(/[._-]+/g, " ") || "NOIR Client";
    const profile: NoirClientProfile = {
      name: fallbackName,
      email: loginEmail.trim(),
      phone: "",
      address: "",
      preferredSize: "M",
    };
    saveClientProfile(profile);
    onClose();
  };

  const [signUpError, setSignUpError] = useState<string | null>(null);

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(signUpEmail)) {
      setSignUpError("Please enter a valid email address.");
      return;
    }
    if (!isValidPhone(signUpPhone)) {
      setSignUpError("Please enter a valid phone number.");
      return;
    }
    if (!isStrongPassword(signUpPassword)) {
      setSignUpError(
        "Password must be at least 10 characters with uppercase, lowercase, a number, and a special character.",
      );
      return;
    }

    setSignUpError(null);
    const cleanEmail = sanitizeInputText(signUpEmail, 160).toLowerCase();
    const fallbackName =
      cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") || "NOIR Client";
    const profile: NoirClientProfile = {
      name: sanitizeInputText(signUpName, 120) || fallbackName,
      email: cleanEmail,
      phone: sanitizeInputText(signUpPhone, 40),
      address: "",
      preferredSize: signUpSize,
    };
    saveClientProfile(profile);
    onClose();
  };

  const handleGoogleLogin = () => {
    saveClientProfile({
      name: "NOIR Google Client",
      email: "client@gmail.com",
      phone: "",
      address: "",
      preferredSize: "M",
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[3px] flex items-center justify-center p-4 select-text"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="noir-popup-card relative w-full max-w-[920px] md:h-[620px] max-h-[92dvh] rounded-2xl overflow-hidden bg-[#F7F8FA] shadow-[0_28px_80px_rgba(16,18,24,0.28)]"
      >
        {/* Top-Right Close Button (auto-adapts color when dark image panel slides right) */}
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className={`absolute top-5 right-5 z-30 p-1.5 transition-colors duration-300 cursor-pointer ${
            isSignUp
              ? "text-[#16171A]/70 md:text-white/80 hover:text-[#16171A] md:hover:text-white"
              : "text-[#16171A]/65 hover:text-[#16171A]"
          }`}
        >
          <X className="w-4 h-4" strokeWidth={1.8} />
        </button>

        {/* LEFT HALF: SIGN UP FORM (revealed when image slides to the right) */}
        <div
          className={`w-full md:absolute md:inset-y-0 md:left-0 md:w-1/2 p-7 sm:p-9 md:p-10 flex flex-col justify-center overflow-y-auto no-scrollbar bg-[#F7F8FA] transition-all duration-[550ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
            isSignUp
              ? "flex opacity-100 md:translate-x-0 md:pointer-events-auto z-10"
              : "hidden md:flex md:opacity-0 md:-translate-x-6 md:pointer-events-none z-0"
          }`}
        >
          <div>
            <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#5C616D] uppercase">
              WELCOME TO NOIR.
            </p>
            <h2 className="font-sans text-[25px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#111111] leading-tight mt-1">
              Create Your Account
            </h2>
            <p className="font-body text-[12.5px] text-[#6E737F] mt-1">
              Fill in your details to get started
            </p>
          </div>

          <form onSubmit={handleSignUpSubmit} className="mt-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  required
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-10 pr-3 py-2.5 text-[12.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                />
              </div>

              <div className="relative">
                <Phone
                  className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  type="tel"
                  value={signUpPhone}
                  onChange={(e) => setSignUpPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-10 pr-3 py-2.5 text-[12.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                />
              </div>
            </div>

            <div className="relative">
              <Mail
                className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type="email"
                required
                value={signUpEmail}
                onChange={(e) => setSignUpEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-10 pr-4 py-2.5 text-[12.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-4 gap-2 font-mono">
              {["S", "M", "L", "XL"].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSignUpSize(sz)}
                  className={`py-2 rounded-xl border text-[11px] font-semibold tracking-[0.12em] transition-colors cursor-pointer ${
                    signUpSize === sz
                      ? "border-[#16171A] bg-[#16171A] text-white"
                      : "border-[#16171A]/18 text-[#16171A] hover:border-[#16171A]"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <div className="relative">
              <Lock
                className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type={showSignUpPassword ? "text" : "password"}
                required
                minLength={10}
                value={signUpPassword}
                onChange={(e) => {
                  setSignUpPassword(e.target.value);
                  if (signUpError) setSignUpError(null);
                }}
                placeholder="Password (10+ chars, Aa1!)"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-10 pr-10 py-2.5 text-[12.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
              <button
                type="button"
                aria-label={
                  showSignUpPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowSignUpPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5C616D] hover:text-[#111111] transition-colors cursor-pointer"
              >
                {showSignUpPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.6} />
                )}
              </button>
            </div>

            {signUpError && (
              <p
                role="alert"
                className="rounded-xl bg-[#7F2323] text-white px-3.5 py-2 font-body text-[11.5px] leading-snug"
              >
                {signUpError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#111215] text-white font-sans text-[13px] font-semibold tracking-[0.04em] hover:bg-[#24262C] transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </form>

          {/* OR + Compact Social Row */}
          <div className="flex items-center gap-3 my-4">
            <span className="h-px flex-1 bg-[#111111]/10" />
            <span className="font-body text-[11.5px] text-[#6E737F]">or</span>
            <span className="h-px flex-1 bg-[#111111]/10" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl border border-[#16171A]/15 bg-transparent hover:bg-black/[0.03] font-body text-[12.5px] font-medium text-[#16171A] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <p className="mt-4 text-center font-body text-[12.5px] text-[#5C616D]">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => onChangeMode("LOGIN")}
              className="font-semibold text-[#8E3A3A] hover:underline cursor-pointer"
            >
              Login
            </button>
          </p>
        </div>

        {/* RIGHT HALF: LOGIN FORM (revealed when image slides to the left) */}
        <div
          className={`w-full md:absolute md:inset-y-0 md:right-0 md:w-1/2 p-7 sm:p-10 md:p-11 flex flex-col justify-center overflow-y-auto no-scrollbar bg-[#F7F8FA] transition-all duration-[550ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
            !isSignUp
              ? "flex opacity-100 md:translate-x-0 md:pointer-events-auto z-10"
              : "hidden md:flex md:opacity-0 md:translate-x-6 md:pointer-events-none z-0"
          }`}
        >
          <div>
            <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#5C616D] uppercase">
              WELCOME TO NOIR.
            </p>
            <h2 className="font-sans text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#111111] leading-tight mt-1.5">
              Login to Your Account
            </h2>
            <p className="font-body text-[13px] text-[#6E737F] mt-1">
              Enter your details to continue
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-3.5">
            <div className="relative">
              <Mail
                className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  setForgotSent(false);
                }}
                placeholder="Email Address"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-10 pr-4 py-3 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock
                className="w-4 h-4 text-[#6E737F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type={showLoginPassword ? "text" : "password"}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-10 pr-10 py-3 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
              <button
                type="button"
                aria-label={
                  showLoginPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowLoginPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5C616D] hover:text-[#111111] transition-colors cursor-pointer"
              >
                {showLoginPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.6} />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5 text-[12px] font-body">
              <label className="inline-flex items-center gap-2 text-[#3A3D45] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-[#16171A] cursor-pointer"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotSent(true)}
                className="font-medium text-[#16171A] hover:underline cursor-pointer"
              >
                {forgotSent ? "Reset link sent" : "Forgot password?"}
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#111215] text-white font-sans text-[13px] font-semibold tracking-[0.04em] hover:bg-[#24262C] transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <span>Login</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <span className="h-px flex-1 bg-[#111111]/10" />
            <span className="font-body text-[12px] text-[#6E737F]">or</span>
            <span className="h-px flex-1 bg-[#111111]/10" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl border border-[#16171A]/15 bg-transparent hover:bg-black/[0.03] font-body text-[12.5px] font-medium text-[#16171A] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <p className="mt-5 text-center font-body text-[12.5px] text-[#5C616D]">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => {
                setForgotSent(false);
                onChangeMode("SIGNUP");
              }}
              className="font-semibold text-[#8E3A3A] hover:underline cursor-pointer"
            >
              Sign up
            </button>
          </p>
        </div>

        {/* SLIDING VISUAL OVERLAY PANEL (Left on Login -> Slides Right on Sign Up) */}
        <div
          className={`hidden md:flex absolute inset-y-0 left-0 w-1/2 z-20 bg-[#111215] flex-col justify-between p-9 overflow-hidden transition-transform duration-[650ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
            isSignUp ? "translate-x-full" : "translate-x-0"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/profile/auth-model.jpg"
            alt="NOIR Campaign"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/90 via-[#0B0C0E]/25 to-[#0B0C0E]/35"
          />

          <div className="relative z-10">
            <span className="font-sans text-[28px] font-bold tracking-[0.06em] text-white leading-none">
              NOIR.
            </span>
          </div>

          <div className="relative z-10">
            <h2 className="font-sans text-[30px] lg:text-[34px] font-bold tracking-[-0.02em] text-white leading-[1.15]">
              {isSignUp ? (
                <>
                  Crafted For Permanence.
                  <br />
                  Join NOIR.
                </>
              ) : (
                <>
                  More Than Fashion.
                  <br />A Lifestyle.
                </>
              )}
            </h2>
            <p className="font-body mt-3 text-[13px] text-white/80 leading-relaxed max-w-[290px]">
              Join NOIR and be part of a community that values style, quality
              and confidence.
            </p>
            <div className="h-px w-full bg-white/25 mt-6 mb-4" />
            <p className="font-mono text-[9.5px] font-medium tracking-[0.22em] text-white/85 uppercase">
              SHOP · EXPLORE · BE YOU
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
