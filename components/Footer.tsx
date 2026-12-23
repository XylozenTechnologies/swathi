"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WaveDivider } from "@/components/WaveDivider";

export function Footer() {
  const pathname = usePathname();

  if (pathname === "/login") {
    return null;
  }

  return (
    <footer className="relative bg-[#193624] text-[#f5f7f4]">
      {/* Organic wave transitioning into the deep forest footer */}
      <div className="bg-[#f7f9f6]">
        <WaveDivider fillColor="#193624" variant="gentle" />
      </div>

      <div className="mx-auto max-w-7xl px-6 pt-10 pb-14 lg:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#12281a] text-[#34d399]">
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
                  <path
                    d="M9 8h7M9 12h5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="font-editorial text-2xl font-semibold tracking-tight text-[#f4f1ea]">
                Swathi Books
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#cbd8cf]">
              Healthy knowledge. Practical ideas. Better everyday choices for
              the modern mind.
            </p>
            <p className="mt-4 text-sm text-[#9db4a6]">
              Indiranagar, Bengaluru · hello@swathibooks.example
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#34d399]">
                The Book
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#cbd8cf]">
                <li>
                  <Link
                    href="/books#ebook"
                    className="transition-colors hover:text-white"
                  >
                    E-Book Edition
                  </Link>
                </li>
                <li>
                  <Link
                    href="/books#paperback"
                    className="transition-colors hover:text-white"
                  >
                    Paperback Edition
                  </Link>
                </li>
                <li>
                  <Link
                    href="/books#chapters"
                    className="transition-colors hover:text-white"
                  >
                    Chapter Breakdown
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#34d399]">
                Company
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#cbd8cf]">
                <li>
                  <Link
                    href="/about"
                    className="transition-colors hover:text-white"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="transition-colors hover:text-white"
                  >
                    Contact
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact#faq"
                    className="transition-colors hover:text-white"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#34d399]">
                Account
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#cbd8cf]">
                <li>
                  <Link
                    href="/login"
                    className="transition-colors hover:text-white"
                  >
                    Member Login
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="transition-colors hover:text-white"
                  >
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="transition-colors hover:text-white"
                  >
                    Bulk Orders
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-xs text-[#9db4a6] sm:flex-row sm:items-center">
          <p>© 2026 Swathi Books. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="transition-colors hover:text-white">
              Editorial Standards
            </Link>
            <Link
              href="/contact"
              className="transition-colors hover:text-white"
            >
              Reader Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
