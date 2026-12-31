import type { LayerId } from "./home-layers";

export interface CapabilityItem {
  id: string;
  index: string;
  title: string;
  layer: LayerId;
  summary: string;
  headline: string;
  description: string;
  includes: string[];
  idealFor: string;
}

export const LAYER_LABELS: { id: LayerId; label: string }[] = [
  { id: "experience", label: "Experience" },
  { id: "intelligence", label: "Intelligence" },
  { id: "infrastructure", label: "Infrastructure" },
];

export const LAYER_IMAGES: Record<LayerId, { src: string; alt: string }> = {
  experience: {
    src: "/images/home/cap-experience.jpg",
    alt: "Three stacked architectural glass layers highlighting the top Experience layer in cobalt blue",
  },
  intelligence: {
    src: "/images/home/cap-intelligence.jpg",
    alt: "Three stacked architectural glass layers highlighting the middle Intelligence layer in luminous cyan-cobalt glass",
  },
  infrastructure: {
    src: "/images/home/cap-infrastructure.jpg",
    alt: "Three stacked architectural glass layers highlighting the bottom Infrastructure layer in deep sapphire blue",
  },
};

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: "websites",
    index: "01",
    title: "Websites and e-commerce",
    layer: "experience",
    summary:
      "Brand websites, booking sites, and online stores built for speed and clarity.",
    headline: "Websites built around a business goal, not just a look.",
    description:
      "Company sites, landing pages, portfolios, nonprofit sites, and online stores designed to communicate your brand clearly and support how your business actually operates—connected to backend systems where needed.",
    includes: [
      "Business & corporate websites",
      "Product & campaign landing pages",
      "Nonprofit & organization sites",
      "Booking platforms & online stores",
    ],
    idealFor: "Businesses, founders, and organizations refreshing or launching online.",
  },
  {
    id: "software",
    index: "02",
    title: "Custom software and full-stack apps",
    layer: "infrastructure",
    summary:
      "Tailored web software replacing spreadsheets and manual internal processes.",
    headline: "Purpose-built software that fits your workflow.",
    description:
      "From internal tools to multi-role customer applications, we design the data model, backend API, authentication, and frontend interface together so every part stays maintainable.",
    includes: [
      "Multi-role web applications",
      "Authentication & permissions",
      "Relational database design",
      "Scalable REST / typed API layers",
    ],
    idealFor: "Teams outgrowing spreadsheets, off-the-shelf SaaS limits, or MVPs.",
  },
  {
    id: "ai-rag",
    index: "03",
    title: "AI agents and RAG systems",
    layer: "intelligence",
    summary:
      "Document-grounded AI assistants and automated reasoning workflows.",
    headline: "Intelligent features built with clarity and guardrails.",
    description:
      "We build retrieval-augmented search, document analysis tools, and task agents grounded in your own data—with clear constraints, evaluation steps, and honest failure handling.",
    includes: [
      "Knowledge-base RAG pipelines",
      "Document & intake triage agents",
      "Structured extraction & summarization",
      "Human-in-the-loop review flows",
    ],
    idealFor:
      "Organizations wanting practical AI tied directly to verified internal content.",
  },
  {
    id: "mobile",
    index: "04",
    title: "Mobile applications",
    layer: "experience",
    summary: "Focused iOS, Android, and mobile-first web experiences.",
    headline: "Mobile products designed for everyday thumbs and speed.",
    description:
      "Whether a responsive mobile-first web platform or a dedicated mobile app, we scope the right approach based on your users, offline needs, and ongoing maintenance budget.",
    includes: [
      "Cross-platform mobile apps",
      "Mobile-first booking & service flows",
      "Push & email notification wiring",
      "Shared API backend integration",
    ],
    idealFor: "Customer-facing services and field teams working primarily on phones.",
  },
  {
    id: "cms",
    index: "05",
    title: "CMS, dashboards and portals",
    layer: "experience",
    summary: "Admin consoles, member portals, and easy content workflows.",
    headline: "Control your content and operations without calling a developer.",
    description:
      "Clean administrative panels let you update pages, review bookings, manage members, and monitor key numbers directly—with role permissions keeping sensitive actions safe.",
    includes: [
      "Content & gallery management",
      "Order & booking admin panels",
      "Member & client portals",
      "Operational summary views",
    ],
    idealFor: "Nonprofits, service providers, and operators managing daily requests.",
  },
  {
    id: "integrations",
    index: "06",
    title: "API integrations and automation",
    layer: "infrastructure",
    summary: "Connect payments, emails, CRMs, and existing business tools.",
    headline: "Make your existing stack work like one connected system.",
    description:
      "We integrate payment gateways, transactional email, calendars, webhooks, and third-party APIs so information flows reliably without double entry.",
    includes: [
      "Payment checkout & webhook syncing",
      "Transactional email workflows",
      "Third-party API bridges",
      "Scheduled jobs & notifications",
    ],
    idealFor:
      "Teams losing hours each week copying data between disconnected apps.",
  },
  {
    id: "hosting",
    index: "07",
    title: "Hosting, infrastructure and management",
    layer: "infrastructure",
    summary: "Clean deployment, domains, databases, and optional ongoing care.",
    headline: "Steady operation well beyond launch day.",
    description:
      "We handle initial deployment and full handover documentation by default—or stay on to manage hosting, domains, backups, dependencies, and routine technical updates.",
    includes: [
      "Production deployment & SSL",
      "Domain & DNS configuration",
      "Database backups & monitoring",
      "Updates, fixes & minor requests",
    ],
    idealFor:
      "Organizations that prefer a dependable technical partner after launch.",
  },
];

export const CAPABILITY_NEED_MAP: Record<string, string> = {
  websites: "Website or online store",
  software: "Custom software",
  "ai-rag": "AI agent or RAG system",
  mobile: "Mobile app",
  cms: "Dashboard, portal or CMS",
  integrations: "Integrations or automation",
  hosting: "Ongoing management",
};
