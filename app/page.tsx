"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FLAGSHIP_BOOK, type BookFormat } from "@/lib/books";
import { useCart } from "@/components/CartContext";
import { WaveDivider } from "@/components/WaveDivider";
import { FaqSection } from "@/components/FaqSection";

const PHILOSOPHY_CARDS = [
  {
    title: "15-Minute Prep",
    body: "Say goodbye to hours in the kitchen. Our system is designed for busy professionals who need quick, healthy meals.",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    title: "Balanced Macros",
    body: "Every recipe is structured to provide the right ratio of proteins, healthy fats, and complex carbs.",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
  },
  {
    title: "Vibrant Flavors",
    body: "No more bland diet food. Discover tested dressings and crunch pairings that make eating healthy enjoyable.",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </svg>
    ),
  },
  {
    title: "Sustainable Health",
    body: "Build a lasting relationship with food. These are not crash diets, they are lifelong habits for steady energy.",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
];

const READER_STORIES = [
  {
    stars: 5,
    quote:
      "This book gave me so much clarity on salad veggies, proteins, and the formula for creating my own bowls. Very informative and practical.",
    name: "Usman",
    role: "Reader",
  },
  {
    stars: 5,
    quote:
      "Loved the clean layout and structured system! Makes prepping weekday lunches fast, colorful, and genuinely enjoyable.",
    name: "Kandhan",
    role: "Reader",
  },
  {
    stars: 5,
    quote:
      "The 5-day storage tips and six-minute dressing ratios alone saved me hours every week. Everything stays crisp.",
    name: "Meera R.",
    role: "Reader",
  },
];

export default function HomePage() {
  const { addItem } = useCart();
  const book = FLAGSHIP_BOOK;
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>("E-BOOK");

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#132a1c] pt-28 pb-36 text-center">
        <img
          src="/images/hero-collage.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#132a1c]/70 via-[#1b432a]/50 to-[#143320]/65"
        />

        <div className="hero-enter relative z-10 mx-auto max-w-5xl px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#f4f1ea] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
            Welcome to
          </div>

          <h1 className="mt-6 font-editorial text-5xl font-semibold uppercase tracking-tight text-[#f4f1ea] sm:text-7xl lg:text-[5.5rem] lg:leading-[1.02]">
            Swathi Books
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg font-medium leading-relaxed text-[#f4f1ea] sm:text-2xl">
            Knowledge that feeds your mind.
            <span className="block font-semibold italic text-[#34d399]">
              Habits that fit your life.
            </span>
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/books"
              className="btn-press inline-flex h-13 items-center gap-2.5 rounded-full bg-[#f8faf8] px-8 text-sm font-semibold text-[#112217] shadow-lg hover:bg-white"
            >
              <span>Explore the Book</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Wave into Forest Green Feature Strip */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <WaveDivider fillColor="#193624" variant="crest" />
        </div>
      </section>

      {/* 2. FOREST GREEN 3-ICON FEATURE STRIP (Matching Screenshot 1) */}
      <section className="relative bg-[#193624] px-6 pt-16 pb-28 text-[#f4f1ea] lg:px-10">
        <div className="mx-auto grid max-w-5xl gap-8 text-center sm:grid-cols-3">
          <div className="flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white">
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
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-white">
              27 Core Recipes
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white">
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
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.4 1.13H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
              </svg>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-white">
              Smart Framework System
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white">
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
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-white">
              Secure Checkout
            </p>
          </div>
        </div>

        {/* Wave into Dark Premium Collection */}
        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#0c1710" variant="gentle" />
        </div>
      </section>

      {/* 3. PREMIUM COLLECTION SECTION */}
      <section className="relative bg-[#0c1710] px-6 pt-16 pb-28 text-[#f4f1ea] lg:px-10 lg:pt-20 lg:pb-36">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#cbd8cf]">
              <span className="text-[#34d399]" aria-hidden="true">
                ★
              </span>
              Premium Collection
            </span>

            <h2 className="mt-6 font-editorial text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Transform Your <span className="text-[#2eb86b]">Diet.</span>
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#a8bab0]">
              Discover our flagship digital and print resource engineered to
              help you achieve peak daily energy without sacrificing the foods
              you love.
            </p>
          </div>

          <div className="mt-14 grid items-center gap-10 rounded-[2rem] border border-white/10 bg-[#122117] p-7 sm:p-10 lg:grid-cols-12 lg:p-14">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                {book.formats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setSelectedFormat(fmt)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                      selectedFormat === fmt
                        ? "border-[#2eb86b] bg-[#2eb86b]/15 text-[#34d399]"
                        : "border-white/15 bg-white/5 text-[#cbd8cf] hover:border-white/30"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
                <span className="ml-1 text-xs text-[#8fa396]">
                  {book.pages} pages · {book.readingTime}
                </span>
              </div>

              <h3 className="mt-6 font-editorial text-3xl font-semibold leading-tight text-white sm:text-5xl">
                {book.title}
              </h3>

              <p className="mt-4 text-base leading-relaxed text-[#b7c6bc]">
                {book.description}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#cbd8cf]">
                {book.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2eb86b]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => addItem(book, selectedFormat)}
                  className="btn-press inline-flex h-12 items-center gap-2 rounded-full bg-[#2eb86b] px-7 text-sm font-semibold text-[#09120c] hover:bg-[#34d399]"
                >
                  <span>
                    Add {selectedFormat} — Rs.{" "}
                    {selectedFormat === "E-BOOK"
                      ? book.ebookPrice
                      : book.paperbackPrice}
                  </span>
                </button>
                <Link
                  href="/books"
                  className="btn-press inline-flex h-12 items-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white hover:bg-white/10"
                >
                  View Full Book
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#09120c] p-3 shadow-2xl">
                <img
                  src={book.coverImage}
                  alt={`${book.title} book cover`}
                  className="aspect-[4/5] w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Wave into Light Cream Philosophy Section */}
        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>

      {/* 4. THE PHILOSOPHY SECTION (Matching Screenshot 2) */}
      <section className="bg-[#f7f9f6] px-6 py-20 lg:px-10 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full bg-[#173121]/8 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#173121]">
              The Philosophy
            </span>
            <h2 className="mt-4 font-editorial text-4xl font-semibold leading-tight tracking-tight text-[#112217] sm:text-5xl">
              Why the Smart Salad System?
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#4b5d52]">
              We believe that eating healthy should not feel like a punishment.
              The Smart Salad System was created to bridge the gap between
              supreme nutrition and exceptional taste, without eating up your
              valuable time.
            </p>
            <Link
              href="/books"
              className="mt-8 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-[#112217] hover:text-[#2eb86b]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#173121] text-white transition-transform hover:scale-105">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
              <span>Explore the Book</span>
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {PHILOSOPHY_CARDS.map((card) => (
              <article
                key={card.title}
                className="book-card rounded-2xl border border-[#112217]/8 bg-white p-7 shadow-[0_6px_24px_rgba(12,23,16,0.04)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#173121]/8 text-[#173121]">
                  {card.icon}
                </div>
                <h3 className="mt-5 font-editorial text-xl font-semibold text-[#112217]">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4b5d52]">
                  {card.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. READER STORIES SECTION (Matching Screenshot 3) */}
      <section className="bg-[#f7f9f6] px-6 pt-8 pb-20 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="font-editorial text-4xl font-semibold tracking-tight text-[#112217] sm:text-5xl">
              Reader Stories
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#4b5d52] sm:text-base">
              Join thousands of readers who have elevated their daily meals and
              habits with our flagship guide.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {READER_STORIES.map((story) => (
              <article
                key={story.name}
                className="book-card flex flex-col justify-between rounded-2xl border border-[#112217]/8 bg-white p-7 shadow-[0_6px_24px_rgba(12,23,16,0.04)]"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-[#2eb86b]"
                    aria-label={`${story.stars} out of 5 stars`}
                  >
                    {Array.from({ length: story.stars }).map((_, idx) => (
                      <span key={idx} aria-hidden="true">
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#4b5d52]">
                    “{story.quote}”
                  </p>
                </div>
                <div className="mt-6">
                  <p className="text-sm font-semibold text-[#112217]">
                    {story.name}
                  </p>
                  <p className="text-xs text-[#4b5d52]">{story.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ SECTION */}
      <FaqSection />
    </div>
  );
}
