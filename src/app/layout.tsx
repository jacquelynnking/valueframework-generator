import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Value Framework Generator",
  description: "Generate value framework summaries from sales call transcripts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
