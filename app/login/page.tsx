"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [signedInUser, setSignedInUser] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "signup" && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError("");
    setSignedInUser(fullName.trim() || email.split("@")[0]);
  };

  return (
    <div className="grid min-h-screen bg-[#f5f3ed] lg:grid-cols-2">
      {/* Left Panel: Editorial Forest-Green Brand & Quote */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#193624] p-12 pt-32 text-[#f4f1ea] lg:flex">
        <img
          src="/images/hero-collage.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#173322]/85 via-[#193624]/80 to-[#0e2115]/95"
        />

        {/* Brand Mark */}
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c28b]/40 bg-[#12281a]/70 text-[#d6c28b]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-editorial text-xl font-semibold tracking-wide text-[#e5d5a7]">
            SWATHI BOOKS
          </span>
        </div>

        {/* Center-Bottom Editorial Quote */}
        <div className="relative z-10 my-auto max-w-lg py-16">
          <blockquote className="font-editorial text-4xl font-semibold leading-snug tracking-tight text-white xl:text-[2.65rem]">
            “Structured systems turn everyday meals into effortless lifelong
            habits.”
          </blockquote>
          <p className="mt-5 text-sm font-medium tracking-wide text-[#cbd8cf]">
            The Smart Salad System · Swathi Menon
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#9db4a6]">
          Instant E-Book access &amp; paperback order tracking.
        </div>
      </div>

      {/* Right Panel: Clean Cream Login Form */}
      <div className="flex flex-col items-center justify-center bg-[#f5f3ed] px-6 pt-32 pb-20 sm:px-12 lg:pt-28">
        <div className="w-full max-w-md">
          {signedInUser ? (
            <div className="rounded-2xl border border-[#112217]/10 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#193624]/10 text-[#193624]">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h1 className="mt-5 font-editorial text-3xl font-semibold text-[#112217]">
                Welcome back, {signedInUser}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4b5d52]">
                You are signed in to your Swathi Books reader library. Your
                E-Book downloads and order history are ready.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                <Link
                  href="/books"
                  className="btn-press flex h-12 items-center justify-center rounded-xl bg-[#152d1d] text-sm font-semibold text-white hover:bg-[#1f422d]"
                >
                  View The Smart Salad System →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSignedInUser(null);
                    setPassword("");
                  }}
                  className="btn-press flex h-11 items-center justify-center rounded-xl border border-[#112217]/20 text-sm font-medium text-[#112217] hover:bg-[#112217]/5"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Top Navigation Row */}
              <div className="flex items-center justify-between border-b border-[#112217]/10 pb-4 text-xs">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 font-medium text-[#4b5d52] transition-colors hover:text-[#112217]"
                >
                  <span aria-hidden="true">←</span>
                  <span>Back to website</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "login" ? "signup" : "login");
                    setError("");
                  }}
                  className="font-semibold text-[#112217] hover:text-[#258a52]"
                >
                  {mode === "login"
                    ? "Need an account? Sign up"
                    : "Have an account? Sign in"}
                </button>
              </div>

              {/* Heading */}
              <h1 className="mt-8 font-editorial text-3xl font-semibold tracking-tight text-[#112217] sm:text-4xl">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h1>

              {/* Form */}
              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-[#112217]"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Swathi Menon"
                      className="mt-2 h-11 w-full rounded-xl border border-[#112217]/15 bg-white px-4 text-sm text-[#112217] placeholder:text-[#8a978f] focus:border-[#193624] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-[#112217]"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-2">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a978f]"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="h-11 w-full rounded-xl border border-[#112217]/15 bg-white pr-4 pl-10 text-sm text-[#112217] placeholder:text-[#8a978f] focus:border-[#193624] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-[#112217]"
                    >
                      Password
                    </label>
                    {mode === "login" && (
                      <Link
                        href="/contact"
                        className="text-xs font-medium text-[#4b5d52] hover:text-[#112217]"
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <div className="relative mt-2">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a978f]"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-[#112217]/15 bg-white pr-11 pl-10 text-sm text-[#112217] placeholder:text-[#8a978f] focus:border-[#193624] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a978f] hover:text-[#112217]"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  </div>
                </div>

                {mode === "login" && (
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#4b5d52]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-[#112217]/25 accent-[#152d1d]"
                    />
                    <span>Remember me for 30 days</span>
                  </label>
                )}

                {error && (
                  <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#152d1d] text-sm font-semibold text-white hover:bg-[#1f422d]"
                >
                  <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-[#4b5d52]">
                {mode === "login"
                  ? "Don't have an account yet? "
                  : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "login" ? "signup" : "login");
                    setError("");
                  }}
                  className="font-semibold text-[#112217] hover:underline"
                >
                  {mode === "login" ? "Create your account" : "Sign in"}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
