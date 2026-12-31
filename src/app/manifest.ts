import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DORVANTECH",
    short_name: "DORVANTECH",
    description:
      "Custom websites, software systems and AI-powered tools built for your business.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFBFC",
    theme_color: "#FAFBFC",
    icons: [
      {
        src: "/pwa-icon/192",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
