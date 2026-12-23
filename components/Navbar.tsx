"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/books", label: "Books" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-4 z-40 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <nav
          aria-label="Primary navigation"
          className="flex h-16 items-center justify-between rounded-full border border-[#112217]/10 bg-[#f3f6f2]/92 px-4 shadow-[0_8px_30px_rgba(12,23,16,0.10)] backdrop-blur-md sm:px-6"
        >
          {/* Left: Brand Logo */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 text-[#112217] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2eb86b]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#112217]/20 bg-white text-[#173121]">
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
                  stroke="#2eb86b"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="font-editorial text-lg font-semibold tracking-tight text-[#112217] sm:text-xl">
              Swathi Books
            </span>
          </Link>

          {/* Center: Desktop Links */}
          <div className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative py-1 text-[15px] font-medium transition-colors ${
                    isActive
                      ? "text-[#112217]"
                      : "text-[#4b5d52] hover:text-[#112217]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#173121]" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Cart, Login, Shop Now */}
          <div className="hidden items-center gap-4 md:flex">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart, ${totalItems} items`}
              className="btn-press relative flex h-10 w-10 items-center justify-center rounded-full text-[#112217] hover:bg-[#112217]/8"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2eb86b] px-1 text-[11px] font-bold text-[#09120c]">
                  {totalItems}
                </span>
              )}
            </button>

            <Link
              href="/login"
              aria-current={pathname === "/login" ? "page" : undefined}
              className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#112217] transition-colors hover:text-[#2eb86b]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Login</span>
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart, ${totalItems} items`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#112217] hover:bg-[#112217]/8"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2eb86b] px-1 text-[10px] font-bold text-[#09120c]">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#112217]/15 bg-white text-[#112217]"
            >
              {mobileOpen ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Menu Panel */}
        {mobileOpen && (
          <div className="mt-2 rounded-3xl border border-[#112217]/10 bg-[#f5f7f4] p-5 shadow-xl md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex h-12 items-center rounded-xl px-4 text-base font-medium ${
                      isActive
                        ? "bg-[#173121]/10 text-[#112217]"
                        : "text-[#4b5d52] hover:bg-[#112217]/5 hover:text-[#112217]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex h-12 items-center rounded-xl px-4 text-base font-medium text-[#4b5d52] hover:bg-[#112217]/5 hover:text-[#112217]"
              >
                Login
              </Link>
            </div>
            <div className="mt-4 border-t border-[#112217]/10 pt-4">
              <Link
                href="/books"
                onClick={() => setMobileOpen(false)}
                className="btn-press flex h-12 w-full items-center justify-center rounded-full bg-[#173121] text-sm font-semibold uppercase tracking-wider text-[#f5f7f4]"
              >
                Shop Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
