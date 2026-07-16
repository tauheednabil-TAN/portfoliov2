import type { Metadata } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";

// Display face for the café brand + comic bubbles only; everything else uses
// the platform's system font (optical sizing + legibility come free).
const display = Baloo_2({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Nabil's Café ☕ — Tauheed Ahmed Nabil",
  description:
    "Walk into Nabil's café: chat with anime-Nabil, book a coffee, explore his roadmap. CS student · Agentic AI & Automation Builder · Cybersecurity · QA Tester.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
