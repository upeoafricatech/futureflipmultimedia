import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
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
      { src: "/icons/futureflip-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/futureflip-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/futureflip-512.png",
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
