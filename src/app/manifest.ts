import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ZAS MART Owner & Marketplace",
    short_name: "ZAS MART",
    description: "ZAS MART Founder and Owner control app",
    start_url: "/owner",
    scope: "/",
    display: "standalone",
    background_color: "#f4f7f4",
    theme_color: "#123c2c",
    orientation: "portrait",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
  };
}
