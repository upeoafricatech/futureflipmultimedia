import { getPublicBrand } from "@/lib/public-brand";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const brand = await getPublicBrand();
  return {
    name: "FutureFlip Multimedia",
    short_name: "FutureFlip",
    description:
      "Youth entertainment, media production and training from Freetown, Sierra Leone.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b1533",
    theme_color: "#0b1533",
    icons: [
      { src: brand.small, sizes: "192x192", type: "image/png" },
      { src: brand.large, sizes: "512x512", type: "image/png" },
      {
        src: brand.maskable,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Vote", url: "/vote" },
      { name: "Watch", url: "/watch" },
      { name: "My classes", url: "/dashboard" },
    ],
  };
}
