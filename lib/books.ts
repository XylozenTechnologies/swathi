export type BookFormat = "E-BOOK" | "PAPERBACK";

export interface ChapterItem {
  number: string;
  title: string;
  pages: string;
  summary: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  formats: BookFormat[];
  ebookPrice: number;
  paperbackPrice: number;
  pages: number;
  readingTime: string;
  rating: string;
  coverImage: string;
  badge?: string;
  description: string;
  highlights: string[];
  chapters: ChapterItem[];
}

export const FLAGSHIP_BOOK: Book = {
  id: "smart-salad-system",
  slug: "the-smart-salad-system",
  title: "The Smart Salad System",
  subtitle: "It's not just a salad book. It's a system.",
  author: "Swathi Menon",
  category: "Nutrition & Meal Systems",
  formats: ["E-BOOK", "PAPERBACK"],
  ebookPrice: 299,
  paperbackPrice: 499,
  pages: 214,
  readingTime: "27 core recipes · 6 dressing formulas",
  rating: "4.9",
  coverImage: "/images/book-salad-system.jpg",
  badge: "Flagship Edition",
  description:
    "A practical nutrition manual built around protein pairing, prep-ahead bases, and six-minute dressings so healthy meals fit into busy weekdays.",
  highlights: [
    "Classification of 27 everyday greens, proteins, and crunch layers",
    "5-day fridge storage guide for crisp, ready-to-assemble ingredients",
    "Macro-balanced bowl blueprints with zero calorie counting",
  ],
  chapters: [
    {
      number: "01",
      title: "Classification of Veggies",
      pages: "pp. 01 – 34",
      summary:
        "Learn how to balance base greens, hydrating crunch, and roasted vegetables for texture that lasts.",
    },
    {
      number: "02",
      title: "Classification of Protein",
      pages: "pp. 35 – 68",
      summary:
        "Pair plant and lean proteins with each bowl so every salad keeps you full through the afternoon.",
    },
    {
      number: "03",
      title: "Dressing Creation System",
      pages: "pp. 69 – 102",
      summary:
        "Master the ratio of acid, fat, aromatics, and salt to build six-minute dressings from pantry staples.",
    },
    {
      number: "04",
      title: "Snack & Meal Salad Recipes",
      pages: "pp. 103 – 156",
      summary:
        "27 core recipes organized by prep time, from 8-minute weekday lunches to hearty dinner bowls.",
    },
    {
      number: "05",
      title: "Safe Storage Tips",
      pages: "pp. 157 – 184",
      summary:
        "Wash, spin, layer, and store greens and toppings in glass containers so ingredients stay crisp for 5 days.",
    },
    {
      number: "06",
      title: "The Golden Formula",
      pages: "pp. 185 – 214",
      summary:
        "Combine base, protein, crunch, and dressing on autopilot to invent your own combinations without recipes.",
    },
  ],
};

export const BOOKS: Book[] = [FLAGSHIP_BOOK];
