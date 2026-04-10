import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRE Deal Analyzer — Underwrite Commercial Real Estate Deals",
  description: "Free commercial real estate deal analyzer. Calculate cap rate, NOI, cash-on-cash return, DSCR, and generate professional offer memos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
