import { BrandProvider } from "@/components/brand/Logo";
import { getPublicBrand } from "@/lib/public-brand";
import { company } from "@/lib/content";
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

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getPublicBrand();
  return {
    title: {
      default: "FutureFlip Multimedia",
      template: "%s · FutureFlip Multimedia",
    },
    description:
      "Youth entertainment, media production and training from Freetown, Sierra Leone.",
    openGraph: {
      type: "website",
      siteName: "FutureFlip Multimedia",
      locale: "en_SL",
      images: ["/images/rap-rampage/cypher-06.jpg"],
    },
    twitter: { card: "summary_large_image" },
    icons: {
      icon: brand.small,
      apple: brand.small,
    },
    metadataBase: new URL(company.domain),
  };
}
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-night font-sans text-paper">
        <BrandProvider value={await getPublicBrand()}>
          <RouteScroll />
          {children}
        </BrandProvider>
      </body>
    </html>
  );
}
