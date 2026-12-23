"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";

export function CartDrawer() {
  const {
    items,
    isOpen,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);

  if (!isOpen) return null;

  const handleCheckout = () => {
    setCheckedOut(true);
    clearCart();
  };

  const handleClose = () => {
    setCheckedOut(false);
    closeCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#f5f7f4] text-[#112217] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#112217]/10 px-6 py-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#112217]">
            Your Bag
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#112217]/15 text-[#112217] hover:bg-[#112217]/5"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {checkedOut ? (
            <div className="rounded-2xl border border-[#2eb86b]/30 bg-white p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2eb86b]/15 text-[#173121]">
                <svg
                  width="24"
                  height="24"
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
              <h3 className="mt-4 font-editorial text-xl font-semibold text-[#112217]">
                Order Confirmed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4b5d52]">
                Thank you for ordering from Swathi Books. Your digital editions
                and dispatch details are ready in your member account.
              </p>
              <Link
                href="/books"
                onClick={handleClose}
                className="btn-press mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#173121] px-6 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Continue Browsing
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-editorial text-xl text-[#112217]">
                Your bag is empty
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#4b5d52]">
                Explore our E-Books and Paperback editions to start building
                your collection.
              </p>
              <Link
                href="/books"
                onClick={handleClose}
                className="btn-press mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#173121] px-6 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Browse Books
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const unitPrice =
                  item.format === "E-BOOK"
                    ? item.book.ebookPrice
                    : item.book.paperbackPrice;
                return (
                  <li
                    key={`${item.book.id}-${item.format}`}
                    className="flex gap-4 rounded-2xl border border-[#112217]/10 bg-white p-4"
                  >
                    <img
                      src={item.book.coverImage}
                      alt={item.book.title}
                      className="h-24 w-18 shrink-0 rounded-lg object-cover bg-[#173121]/10"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-editorial text-base font-semibold text-[#112217]">
                            {item.book.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() =>
                              removeItem(item.book.id, item.format)
                            }
                            aria-label={`Remove ${item.book.title}`}
                            className="text-xs font-medium text-[#4b5d52] hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                        <span className="mt-1 inline-block rounded-full bg-[#173121]/8 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#173121]">
                          {item.format}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#112217]/15">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.book.id,
                                item.format,
                                item.quantity - 1
                              )
                            }
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center text-sm font-medium text-[#112217]"
                          >
                            -
                          </button>
                          <span className="px-2 text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.book.id,
                                item.format,
                                item.quantity + 1
                              )
                            }
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center text-sm font-medium text-[#112217]"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-base font-semibold text-[#112217]">
                          Rs. {unitPrice * item.quantity}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && !checkedOut && (
          <div className="border-t border-[#112217]/10 bg-white px-6 py-5">
            <div className="flex items-center justify-between text-base">
              <span className="text-[#4b5d52]">Subtotal</span>
              <span className="font-editorial text-2xl font-semibold text-[#112217]">
                Rs. {subtotal}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4b5d52]">
              Instant PDF delivery for E-Books. Free shipping on orders over Rs. 799.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="btn-press mt-4 flex h-12 w-full items-center justify-center rounded-full bg-[#173121] text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#1f422d]"
            >
              Complete Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
