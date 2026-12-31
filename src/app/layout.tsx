import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import "./globals.css";
import "./reference.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dorvantech.in";

export const viewport: Viewport = {
  themeColor: "#FBFBFD",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "DORVANTECH. — Good ideas. Great systems. Built together.",
  description:
    "Custom websites, software, and AI systems built for your business—from the first conversation to life after launch.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "DORVANTECH",
  },
  icons: {
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "DORVANTECH. — Good ideas. Great systems. Built together.",
    description:
      "Custom websites, software, and AI systems built for your business—from the first conversation to life after launch.",
    url: siteUrl,
    siteName: "DORVANTECH",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DORVANTECH. — Good ideas. Great systems. Built together.",
    description:
      "Custom websites, software, and AI systems built for your business—from the first conversation to life after launch.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DORVANTECH",
    url: siteUrl,
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
