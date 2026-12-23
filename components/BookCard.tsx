"use client";

import React, { useState } from "react";
import type { Book, BookFormat } from "@/lib/books";
import { useCart } from "@/components/CartContext";

interface BookCardProps {
  book: Book;
  onInspect?: (book: Book) => void;
}

export function BookCard({ book, onInspect }: BookCardProps) {
  const { addItem } = useCart();
  const [format, setFormat] = useState<BookFormat>("E-BOOK");

  const activePrice =
    format === "E-BOOK" ? book.ebookPrice : book.paperbackPrice;

  return (
    <article className="book-card flex flex-col overflow-hidden rounded-3xl border border-[#112217]/10 bg-white shadow-[0_6px_24px_rgba(12,23,16,0.05)]">
      {/* Cover Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#132a1c]/8">
        <img
          src={book.coverImage}
          alt={`${book.title} cover`}
          className="book-cover-zoom h-full w-full object-cover"
        />
        {book.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-[#173121]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f4f1ea] backdrop-blur-xs">
            {book.badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#4b5d52]">
          <span className="uppercase tracking-wider text-[#2eb86b]">
            {book.category}
          </span>
          <span>{book.pages} pages</span>
        </div>

        <h3 className="mt-2 font-editorial text-2xl font-semibold tracking-tight text-[#112217]">
          {book.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4b5d52]">
          {book.description}
        </p>

        {/* Format Toggle */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#112217]/10 pt-4">
          <div
            className="inline-flex rounded-full bg-[#f5f7f4] p-1"
            role="group"
            aria-label={`Select format for ${book.title}`}
          >
            {book.formats.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  format === fmt
                    ? "bg-[#173121] text-white"
                    : "text-[#4b5d52] hover:text-[#112217]"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <span className="font-editorial text-2xl font-semibold text-[#112217]">
            ${activePrice}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => addItem(book, format)}
            className="btn-press flex h-11 flex-1 items-center justify-center rounded-full bg-[#173121] px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1f422d]"
          >
            Add to Bag
          </button>
          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(book)}
              className="btn-press flex h-11 items-center justify-center rounded-full border border-[#112217]/20 px-4 text-xs font-semibold uppercase tracking-wider text-[#112217] hover:bg-[#112217]/5"
            >
              Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
