import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { RouteScroll } from "@/components/public/route-scroll";
import "./globals.css";

/**
 * Premier League uses a proprietary geometric sans (PremierLeague / Radikal).
 * Outfit is the closest licensed Google Font for that athletic entertainment feel.
 */
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FutureFlip Multimedia",
    template: "%s · FutureFlip Multimedia",
  },
  description:
    "Youth entertainment, media production and training from Freetown, Sierra Leone.",
  icons: {
    apple: "/icons/futureflip-192.png",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full bg-night font-sans text-paper">
        <RouteScroll />
        {children}
      </body>
    </html>
  );
}
