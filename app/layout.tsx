import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TripCraft — AI Travel Planner",
  description: "Plan a day-by-day trip with real places and real travel times.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
