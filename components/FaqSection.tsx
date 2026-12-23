"use client";

import React, { useState } from "react";
import { WaveDivider } from "@/components/WaveDivider";

export const BOOK_FAQS = [
  {
    q: "What formats are available for The Smart Salad System?",
    a: "You can order the instant E-Book (high-resolution PDF with clickable recipe index) for Rs. 299, or the 214-page full-color Paperback for Rs. 499 (which also includes complimentary E-Book access).",
  },
  {
    q: "Are the ingredients easy to find in Indian kitchens?",
    a: "Yes. Every green, protein, and dressing ratio uses everyday pantry staples and local market produce, with practical swaps listed in each module.",
  },
  {
    q: "How long does prep take on a weekday?",
    a: "Once you follow the 5-day wash-and-store framework in Module 05, assembling a balanced meal salad takes under 15 minutes.",
  },
  {
    q: "How soon will I receive my order?",
    a: "E-Books are delivered immediately after checkout. Paperbacks dispatch within 2 business days with tracking.",
  },
];

export function FaqSection({ id }: { id?: string }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <div className="bg-[#f7f9f6]">
        <WaveDivider fillColor="#ffffff" variant="gentle" />
      </div>

      <section
        id={id}
        className="relative bg-white px-6 pt-14 pb-28 lg:px-10 lg:pb-32"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#193624]/8 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#193624]">
              Questions &amp; Answers
            </span>
            <h2 className="mt-4 font-editorial text-4xl font-semibold tracking-tight text-[#112217] sm:text-5xl">
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#4b5d52] sm:text-base">
              Everything you need to know about editions, recipes, and delivery.
            </p>
          </div>

          <div className="mt-12 space-y-4">
            {BOOK_FAQS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#112217]/10 bg-[#f7f9f6] shadow-[0_4px_20px_rgba(12,23,16,0.03)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-editorial text-lg font-semibold text-[#112217] sm:text-xl">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#193624]/8 text-base font-semibold text-[#193624]"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#112217]/8 px-6 pt-3 pb-5 text-sm leading-relaxed text-[#4b5d52]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Wave back to Footer transition base */}
        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>
    </>
  );
}
