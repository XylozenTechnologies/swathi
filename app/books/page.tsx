"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FLAGSHIP_BOOK, type BookFormat } from "@/lib/books";
import { useCart } from "@/components/CartContext";
import { WaveDivider } from "@/components/WaveDivider";

export default function BooksPage() {
  const { addItem } = useCart();
  const book = FLAGSHIP_BOOK;
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>("E-BOOK");

  const activePrice =
    selectedFormat === "E-BOOK" ? book.ebookPrice : book.paperbackPrice;

  return (
    <div className="min-h-screen bg-[#f7f9f6]">
      {/* Top Dark Header with Wave */}
      <section className="relative bg-[#0c1710] px-6 pt-36 pb-24 text-[#f4f1ea] lg:px-10">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#34d399]">
            {book.badge}
          </span>
          <h1 className="mt-4 font-editorial text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            {book.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#b7c6bc] sm:text-lg">
            {book.subtitle} Written by {book.author} · {book.pages} pages.
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>

      {/* Main Single-Book Showcase */}
      <section className="px-6 py-16 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Book Cover */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#112217]/10 bg-white p-4 shadow-xl">
              <img
                src={book.coverImage}
                alt={`${book.title} cover`}
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-[#112217]/10 bg-white p-4">
                <p className="font-editorial text-2xl font-semibold text-[#112217]">
                  {book.pages}
                </p>
                <p className="mt-0.5 text-xs text-[#4b5d52]">Pages</p>
              </div>
              <div className="rounded-2xl border border-[#112217]/10 bg-white p-4">
                <p className="font-editorial text-2xl font-semibold text-[#112217]">
                  27
                </p>
                <p className="mt-0.5 text-xs text-[#4b5d52]">Core Recipes</p>
              </div>
              <div className="rounded-2xl border border-[#112217]/10 bg-white p-4">
                <p className="font-editorial text-2xl font-semibold text-[#112217]">
                  6
                </p>
                <p className="mt-0.5 text-xs text-[#4b5d52]">Modules</p>
              </div>
            </div>
          </div>

          {/* Right: Edition Selector & Highlights */}
          <div className="rounded-3xl border border-[#112217]/10 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#2eb86b]">
              {book.category}
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#112217] sm:text-4xl">
              Select Your Format
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4b5d52]">
              {book.description}
            </p>

            {/* Format Cards */}
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                id="ebook"
                onClick={() => setSelectedFormat("E-BOOK")}
                className={`rounded-2xl border p-5 text-left transition-all ${
                  selectedFormat === "E-BOOK"
                    ? "border-[#173121] bg-[#173121]/5 ring-1 ring-[#173121]"
                    : "border-[#112217]/15 bg-[#f7f9f6] hover:border-[#112217]/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#173121]">
                    E-Book (PDF)
                  </span>
                  <span className="font-editorial text-2xl font-semibold text-[#112217]">
                    Rs. {book.ebookPrice}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4b5d52]">
                  Instant high-resolution PDF download plus printable prep
                  worksheets.
                </p>
              </button>

              <button
                type="button"
                id="paperback"
                onClick={() => setSelectedFormat("PAPERBACK")}
                className={`rounded-2xl border p-5 text-left transition-all ${
                  selectedFormat === "PAPERBACK"
                    ? "border-[#173121] bg-[#173121]/5 ring-1 ring-[#173121]"
                    : "border-[#112217]/15 bg-[#f7f9f6] hover:border-[#112217]/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#173121]">
                    Paperback
                  </span>
                  <span className="font-editorial text-2xl font-semibold text-[#112217]">
                    Rs. {book.paperbackPrice}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4b5d52]">
                  214-page full-color print edition with complimentary E-Book
                  PDF.
                </p>
              </button>
            </div>

            {/* Highlights */}
            <div className="mt-7 border-t border-[#112217]/10 pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#112217]">
                What you will learn
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4b5d52]">
                {book.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2eb86b]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => addItem(book, selectedFormat)}
                className="btn-press flex h-12 flex-1 items-center justify-center rounded-full bg-[#173121] px-8 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1f422d]"
              >
                Add {selectedFormat} to Bag — Rs. {activePrice}
              </button>
              <Link
                href="/contact"
                className="btn-press inline-flex h-12 items-center justify-center rounded-full border border-[#112217]/20 px-6 text-xs font-semibold uppercase tracking-wider text-[#112217] hover:bg-[#112217]/5"
              >
                Bulk Inquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Wave into White Chapter Section */}
      <div className="bg-[#f7f9f6]">
        <WaveDivider fillColor="#ffffff" variant="gentle" />
      </div>

      {/* Full Chapter Breakdown */}
      <section
        id="chapters"
        className="relative bg-white px-6 pt-14 pb-32 lg:px-10 lg:pb-36"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-[#193624]/8 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#193624]">
                Inside the Pages
              </span>
              <h2 className="mt-3 font-editorial text-3xl font-semibold tracking-tight text-[#112217] sm:text-4xl">
                Chapter Breakdown
              </h2>
            </div>
            <p className="text-sm font-medium text-[#4b5d52]">
              {book.chapters.length} structured modules · {book.pages} pages
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {book.chapters.map((chapter) => (
              <article
                key={chapter.number}
                className="book-card flex flex-col justify-between rounded-2xl border border-[#112217]/10 bg-[#f7f9f6] p-7 shadow-[0_4px_20px_rgba(12,23,16,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#193624] text-xs font-semibold text-white">
                      {chapter.number}
                    </span>
                    <span className="rounded-full border border-[#112217]/10 bg-white px-3 py-1 text-[11px] font-medium text-[#4b5d52]">
                      {chapter.pages}
                    </span>
                  </div>
                  <h3 className="mt-5 font-editorial text-2xl font-semibold leading-snug text-[#112217]">
                    {chapter.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4b5d52]">
                    {chapter.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Wave back to Footer transition base */}
        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>
    </div>
  );
}
