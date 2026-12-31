export interface CardTheme {
  bg: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  divider: string;
  buttonBg: string;
  buttonText: string;
  buttonHover: string;
  fallbackBg: string;
}

export const HOMEPAGE_GALLERY_CARD = {
  eyebrow: "Project gallery · Archive",
  title: "Explore more projects",
  description:
    "Browse additional builds beyond our featured platforms—including developer tools like BEATS, applied AI workflows like AI Career Agent, and upcoming client launches.",
  stack: ["Web platforms", "Developer tools", "Applied AI", "Automation"],
  metrics: [
    { value: "4+", label: "Documented projects" },
    { value: "3", label: "Core disciplines" },
    { value: "Ongoing", label: "New builds added" },
  ],
  image: "/images/home/case-gallery.jpg",
  imageAlt:
    "Matte graphite laptop and tablet displaying a minimalist portfolio archive grid on a dark stone desk",
  href: "/work",
  ctaLabel: "View project gallery",
};

export const CARD_THEMES: Record<string, CardTheme> = {
  "nirashray-foundation": {
    bg: "#F8F9FB",
    text: "#0B101A",
    muted: "#475569",
    accent: "#2563EB",
    border: "rgba(11, 16, 26, 0.09)",
    divider: "rgba(11, 16, 26, 0.09)",
    buttonBg: "#0B101A",
    buttonText: "#FFFFFF",
    buttonHover: "hover:bg-[#1E293B]",
    fallbackBg: "linear-gradient(135deg, #EEF2F8 0%, #DCE4F2 100%)",
  },
  "kashi-sanatan-seva": {
    bg: "#F3ECE1",
    text: "#1E1914",
    muted: "#574A3B",
    accent: "#8A4E10",
    border: "rgba(30, 25, 20, 0.11)",
    divider: "rgba(30, 25, 20, 0.10)",
    buttonBg: "#1E1914",
    buttonText: "#FAF6EE",
    buttonHover: "hover:bg-[#352C23]",
    fallbackBg: "linear-gradient(135deg, #EFE5D4 0%, #E0D0B8 100%)",
  },
  "project-gallery": {
    bg: "#0E131E",
    text: "#F8FAFC",
    muted: "#A8B3C5",
    accent: "#93C5FD",
    border: "rgba(255, 255, 255, 0.12)",
    divider: "rgba(255, 255, 255, 0.12)",
    buttonBg: "#FFFFFF",
    buttonText: "#0B101A",
    buttonHover: "hover:bg-blue-50",
    fallbackBg: "linear-gradient(135deg, #161E30 0%, #0B101A 100%)",
  },
};
