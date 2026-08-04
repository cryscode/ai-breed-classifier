import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";

import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

// Warm, characterful display serif for headings + a friendly, highly-readable
// humanist sans for body. Exposed as CSS variables consumed by Tailwind's
// `font-display` / `font-sans` tokens.
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: ["normal"],
  variable: "--font-display",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pawspect — AI Pet Breed & Health Scanner",
  description:
    "Find out your pet's breed and what to watch for, health-wise — free, for cats and dogs. Upload a photo for instant breed predictions and general health information.",
  applicationName: "Pawspect",
};

export const viewport: Viewport = {
  themeColor: "#3C2040",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunitoSans.variable}`}>
      <body className="font-sans min-h-screen flex flex-col bg-blush text-plum antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
