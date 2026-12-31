import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DORVANTECH",
    short_name: "DORVANTECH",
    description:
      "Custom websites, software systems and AI-powered tools built for your business.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBFBFD",
    theme_color: "#FBFBFD",
    icons: [
      {
        src: "/brand/favicon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/favicon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
