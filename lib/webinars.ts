export type Webinar = {
  id: number;
  title: string;
  description: string;
  tags: string[];
  minutes: number;
  speakers: number;
  category: string;
  date: string; // ISO
  art: string; // CSS background
};

export type Session = Webinar & { subtitle: string; dateLabel: string; durationLabel: string; priceLabel: string };

export const upcoming: Session[] = [
  {
    id: 101, title: "Hormonal Skin After 30", subtitle: "Eating for skin through your 30s and 40s",
    description: "How hormonal life stages, nutrition and skin health connect, and how protein, healthy fats and antioxidants fit an Indian food-first plate.",
    tags: ["Skin"], minutes: 60, speakers: 1, category: "Skin", date: "2026-01-01",
    dateLabel: "[DATE]", durationLabel: "[DURATION]", priceLabel: "[PRICE]",
    art: "linear-gradient(135deg,#ffc7a6,#f6eddb)",
  },
  {
    id: 102, title: "The Gut-Skin Connection", subtitle: "How everyday food habits relate to your skin",
    description: "What emerging research says, plus how fibre, dietary diversity and fermented foods contribute to gut health.",
    tags: ["Gut", "Skin"], minutes: 60, speakers: 1, category: "Gut", date: "2026-01-01",
    dateLabel: "[DATE]", durationLabel: "[DURATION]", priceLabel: "[PRICE]",
    art: "linear-gradient(135deg,#d8c3f5,#e8e3e6)",
  },
  {
    id: 103, title: "Eat for Your Skin Barrier", subtitle: "Nutrition for hydration and nourishment",
    description: "The part healthy fats, protein, vitamin C and hydration play in normal skin function, with meals from accessible ingredients.",
    tags: ["Skin"], minutes: 60, speakers: 1, category: "Skin", date: "2026-01-01",
    dateLabel: "[DATE]", durationLabel: "[DURATION]", priceLabel: "[PRICE]",
    art: "linear-gradient(135deg,#e4f5c6,#f6eddb)",
  },
  {
    id: 104, title: "The Vegetarian Beauty Plate", subtitle: "Indian meals for skin and gut wellness",
    description: "A practical masterclass on lentils, pulses, vegetables, fruits, nuts, seeds and whole grains in smarter combinations.",
    tags: ["Gut", "Skin"], minutes: 60, speakers: 1, category: "Vegetarian", date: "2026-01-01",
    dateLabel: "[DATE]", durationLabel: "[DURATION]", priceLabel: "[PRICE]",
    art: "linear-gradient(135deg,#f6eddb,#ffc7a6)",
  },
];

const arts = [
  "linear-gradient(115deg,#f1c9c9 0%,#e8a5a5 35%,#f26b3a 48%,#e0cfd0 52%,#d8d2d6 100%)",
  "radial-gradient(circle at 30% 70%,#e45be0 0%,transparent 45%), linear-gradient(135deg,#8fb7ee 0%,#c9a6e6 60%,#e8b4d9 100%)",
  "radial-gradient(circle at 45% 35%,#d9e4ee 0%,#a9cbe0 25%,transparent 45%), linear-gradient(120deg,#9fd0e6 0%,#c9d8e6 50%,#f2a98c 100%)",
  "linear-gradient(100deg,#9fb9c6 0%,#e9b9a3 35%,#b7c9cf 55%,#9fb9c6 100%)",
  "repeating-linear-gradient(120deg,#e4e4e4 0 10px,#c9c9c9 10px 12px), #d8d8d8",
  "radial-gradient(circle at 55% 50%,#f2f2f2 0%,#9a9a9a 18%,#111 35%,#222 100%)",
  "radial-gradient(circle at 60% 35%,#ece5da 0%,#d6cdc1 40%,#b9ae9f 100%)",
  "linear-gradient(160deg,#a7d4e4 0%,#cfd8ee 45%,#e4c9e0 100%)",
  "radial-gradient(circle at 35% 40%,#e9a37a 0%,transparent 45%), linear-gradient(135deg,#f4c9ac 0%,#e9a986 100%)",
];
const speakerCounts = [2, 3, 4, 1, 3, 2, 4, 2, 3];
const categories = ["Client Onboarding", "Tax", "Document Management", "Efficiency", "Automation"];

export const past: Webinar[] = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  title: "Webinar title",
  description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse varius enim in eros.",
  tags: ["Efficiency", "Tax"],
  minutes: 45,
  speakers: speakerCounts[i % 9],
  category: i < 24 ? "Client Onboarding" : categories[i % 5],
  date: new Date(2025, 1, 28 - i).toISOString(),
  art: arts[i % 9],
}));

export const categoryTabs = [
  { name: "Client Onboarding", count: 24 },
  { name: "Tax", count: 8 },
  { name: "Document Management", count: 10 },
  { name: "Efficiency", count: 6 },
  { name: "Automation", count: 12 },
];

// Demo data: other categories reuse the same cards with reassigned category.
export function pastFor(category: string): Webinar[] {
  const counts = Object.fromEntries(categoryTabs.map((c) => [c.name, c.count]));
  return past.slice(0, counts[category] ?? 0).map((w) => ({ ...w, category }));
}
