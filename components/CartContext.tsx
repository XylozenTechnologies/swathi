"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Book, BookFormat } from "@/lib/books";

export interface CartItem {
  book: Book;
  format: BookFormat;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (book: Book, format?: BookFormat) => void;
  removeItem: (bookId: string, format: BookFormat) => void;
  updateQuantity: (bookId: string, format: BookFormat, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = "swathi-books-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CartItem[];
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = (book: Book, format: BookFormat = "E-BOOK") => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.book.id === book.id && item.format === format
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + 1,
        };
        return updated;
      }
      return [...prev, { book, format, quantity: 1 }];
    });
    setIsOpen(true);
  };

  const removeItem = (bookId: string, format: BookFormat) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.book.id === bookId && item.format === format)
      )
    );
  };

  const updateQuantity = (
    bookId: string,
    format: BookFormat,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeItem(bookId, format);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.book.id === bookId && item.format === format
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const unitPrice =
      item.format === "E-BOOK" ? item.book.ebookPrice : item.book.paperbackPrice;
    return sum + unitPrice * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalItems,
        subtotal,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
