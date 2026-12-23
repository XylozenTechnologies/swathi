import React from "react";
import Link from "next/link";
import { WaveDivider } from "@/components/WaveDivider";

const PRINCIPLES = [
  {
    number: "01",
    title: "Tested in Real Kitchens",
    body: "Every recipe, prep list, and habit cue is trialed across normal 40-hour workweeks before it enters the manuscript.",
  },
  {
    number: "02",
    title: "Visuals Before Length",
    body: "Instead of padding chapters with anecdotes, we use ingredient matrices, shelf maps, and single-page checklists.",
  },
  {
    number: "03",
    title: "Built for Repeat Use",
    body: "Digital editions include printable PDF worksheets, and paperbacks use heavy uncoated stock that holds up on a counter.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f7f9f6]">
      {/* Header Band with Wave */}
      <section className="relative bg-[#0c1710] px-6 pt-36 pb-24 text-[#f4f1ea] lg:px-10">
        <div className="mx-auto max-w-5xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#34d399]">
            About Us
          </span>
          <h1 className="mt-5 font-editorial text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Publishing practical books for{" "}
            <span className="text-[#2eb86b]">everyday routines.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#b7c6bc] sm:text-lg">
            Swathi Books started with a single notebook of weekday salad
            formulas and morning focus checklists. Today we publish The Smart
            Salad System for readers who prefer clear systems over hype.
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>

      {/* Story Section */}
      <section className="px-6 py-20 lg:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#112217]/10 bg-[#132a1c] p-3 shadow-xl">
              <img
                src="/images/hero-collage.jpg"
                alt="Editorial book spreads and botanical notes from Swathi Books"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#2eb86b]">
              Our Approach
            </span>
            <h2 className="mt-3 font-editorial text-3xl font-semibold tracking-tight text-[#112217] sm:text-4xl">
              Short enough to finish. Structured enough to keep.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4b5d52]">
              Most wellness books repeat one idea across three hundred pages. We
              edit in the opposite direction: distilling nutrition into modular
              charts, realistic substitutions, and routines that survive busy
              weeks.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#4b5d52]">
              From our editorial desk in Indiranagar, Bengaluru, we release
              updated digital editions alongside small-batch print runs—so
              readers get both immediate access and a physical book worth
              keeping open on the table.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/books"
                className="btn-press inline-flex h-12 items-center rounded-full bg-[#173121] px-7 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1f422d]"
              >
                Explore the Book
              </Link>
              <Link
                href="/contact"
                className="btn-press inline-flex h-12 items-center rounded-full border border-[#112217]/20 bg-white px-7 text-xs font-semibold uppercase tracking-wider text-[#112217] hover:bg-[#112217]/5"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Wave into White Principles Section */}
      <div className="bg-[#f7f9f6]">
        <WaveDivider fillColor="#ffffff" variant="gentle" />
      </div>

      {/* Editorial Principles */}
      <section className="relative bg-white px-6 pt-12 pb-24 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#2eb86b]">
              Editorial Standards
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#112217] sm:text-4xl">
              How every edition is made
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <div
                key={item.number}
                className="rounded-3xl border border-[#112217]/10 bg-[#f7f9f6] p-7"
              >
                <span className="font-editorial text-3xl font-semibold text-[#173121]">
                  {item.number}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#112217]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5d52]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>
    </div>
  );
}
