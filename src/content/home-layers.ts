export type LayerId = "experience" | "intelligence" | "infrastructure";

export interface SystemLayer {
  id: LayerId;
  index: string;
  title: string;
  headline: string;
  description: string;
  deliverables: string[];
  accentColor: string;
}

export interface ChapterStory {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  proofHighlight: string;
  proofCaption: string;
  ctaLabel: string;
  targetSection: string;
  themeBg: string;
  themeText: string;
  themeMuted: string;
  themeAccent: string;
  themeCardBorder: string;
  image: string;
  imageAlt: string;
}

export const SYSTEM_LAYERS: SystemLayer[] = [
  {
    id: "experience",
    index: "01",
    title: "Experience",
    headline: "Interfaces people understand on the first click.",
    description:
      "Websites, booking platforms, client portals, and mobile apps designed around how your customers actually think, decide, and act.",
    deliverables: [
      "Brand websites & stores",
      "Admin dashboards & portals",
      "Mobile & Hindi-first UX",
    ],
    accentColor: "#2563EB",
  },
  {
    id: "intelligence",
    index: "02",
    title: "Intelligence",
    headline: "Practical AI grounded in your real data.",
    description:
      "Custom AI agents, document-backed RAG search, and workflow assistants built with guardrails, citations, and human oversight.",
    deliverables: [
      "RAG knowledge systems",
      "Automated triage & routing",
      "Structured extraction tools",
    ],
    accentColor: "#0F766E",
  },
  {
    id: "infrastructure",
    index: "03",
    title: "Infrastructure",
    headline: "Quiet, resilient engineering underneath it all.",
    description:
      "Clean APIs, database schemas, authentication, automated emails, hosting, and ongoing maintenance so nothing breaks as you grow.",
    deliverables: [
      "Full-stack API architecture",
      "Payments & auth pipelines",
      "Hosting & managed care",
    ],
    accentColor: "#1E293B",
  },
];

export const CHAPTER_STORIES: ChapterStory[] = [
  {
    id: "platforms",
    eyebrow: "01 · Systems & Platforms",
    title: "Custom websites and software shaped around how you operate",
    description:
      "Off-the-shelf templates force your team into workarounds. We design and engineer connected web platforms, customer portals, and booking flows that fit your exact operations from day one.",
    proofHighlight: "100% bespoke scope",
    proofCaption:
      "Every platform is architected for your team, your users, and clean handover.",
    ctaLabel: "Explore capabilities",
    targetSection: "#capabilities",
    themeBg: "#0E2F76",
    themeText: "#F8FAFC",
    themeMuted: "#BBD0F8",
    themeAccent: "#93C5FD",
    themeCardBorder: "rgba(255,255,255,0.12)",
    image: "/images/home/chapter-systems.jpg",
    imageAlt:
      "Interlocking matte ceramic system blocks on a deep sapphire cobalt plinth",
  },
  {
    id: "intelligence",
    eyebrow: "02 · Applied AI & RAG",
    title: "Put grounded AI to work inside real business workflows",
    description:
      "Instead of gimmicky chatbots, we build retrieval-augmented systems that answer from your verified documents, draft structured summaries, and route tasks with clear citations and guardrails.",
    proofHighlight: "Grounded answers first",
    proofCaption:
      "Designed around source documents, clear boundaries, and measurable accuracy.",
    ctaLabel: "See how we handle AI",
    targetSection: "#faq",
    themeBg: "#EAE4DA",
    themeText: "#14171F",
    themeMuted: "#4A5160",
    themeAccent: "#1D4ED8",
    themeCardBorder: "rgba(20,23,31,0.10)",
    image: "/images/home/chapter-ai.jpg",
    imageAlt:
      "Sculpted travertine spheres linked by brass arcs around a frosted quartz prism",
  },
  {
    id: "automation",
    eyebrow: "03 · APIs & Automation",
    title: "Connect the tools you already rely on—without manual glue",
    description:
      "Payments, email alerts, CMS updates, spreadsheets, and internal dashboards work better when they talk to one another. We wire reliable integrations that save hours every week.",
    proofHighlight: "Zero brittle handoffs",
    proofCaption:
      "Clean webhooks, retries, and admin visibility built into every integration.",
    ctaLabel: "View our process",
    targetSection: "#process",
    themeBg: "#0E2E28",
    themeText: "#F4F7F6",
    themeMuted: "#A8C7C0",
    themeAccent: "#7DD3C0",
    themeCardBorder: "rgba(255,255,255,0.12)",
    image: "/images/home/chapter-automation.jpg",
    imageAlt:
      "Minimalist graphite interlocking rails with a central ivory ceramic routing node",
  },
  {
    id: "partnership",
    eyebrow: "04 · Launch & Continuity",
    title: "From first conversation to calm life after launch",
    description:
      "Most builds go quiet the day they ship. With DORVANTECH, you can work directly with the builder for clear handover—or stay on a defined managed plan for updates, hosting, and support.",
    proofHighlight: "Direct builder access",
    proofCaption:
      "No account-manager relay. Clear scope, open changes, transparent terms.",
    ctaLabel: "Start a conversation",
    targetSection: "#contact",
    themeBg: "#121722",
    themeText: "#F8FAFC",
    themeMuted: "#A2AEC2",
    themeAccent: "#60A5FA",
    themeCardBorder: "rgba(255,255,255,0.11)",
    image: "/images/home/chapter-continuity.jpg",
    imageAlt:
      "Four-stage continuity timeline visual showing First call, Written scope, Milestone build, and Launch & care",
  },
];

export const TRUST_PHRASES = [
  "Websites & e-commerce",
  "Custom software",
  "AI agents & RAG systems",
  "Booking platforms",
  "Mobile applications",
  "Admin dashboards & CMS",
  "API integrations",
  "Hosting & managed care",
];

export const LAYER_NEED_MAP: Record<LayerId, string> = {
  experience: "Website or online store",
  intelligence: "AI agent or RAG system",
  infrastructure: "Custom software",
};
