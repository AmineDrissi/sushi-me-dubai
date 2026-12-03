import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sushi Me Dubai — Scroll Canvas Experiment",
  description: "A cinematic, scroll-driven Sushi Me Dubai concept built around precision, choice and Japanese comfort food.",
  openGraph: { title: "Sushi Me Dubai — Scroll Canvas Experiment", description: "Made precise. Eaten your way.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
