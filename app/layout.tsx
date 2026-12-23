import type { Metadata } from "next";
import { Inter } from "next/font/google";
import CookieBanner from "@/components/CookieBanner";
import ModalProvider from "@/components/ModalProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "SwathiWebinar",
  description: "Explore the latest industry news and product features for small business owners and accounting firms.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <ModalProvider>{children}</ModalProvider>
        <CookieBanner />
      </body>
    </html>
  );
}
