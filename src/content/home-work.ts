export { CARD_THEMES, HOMEPAGE_GALLERY_CARD, type CardTheme } from "./home-work-themes";

export type ProjectCategory = "all" | "platforms" | "developer" | "ai";

export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudy {
  id: string;
  slug?: string;
  title: string;
  category: Exclude<ProjectCategory, "all">;
  categoryLabel: string;
  year: string;
  shortDescription: string;
  fullSummary: string;
  challenge: string;
  solution: string;
  capabilities: string[];
  stack: string[];
  metrics: CaseStudyMetric[];
  image?: string;
  url?: string;
  featured?: boolean;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "nirashray-foundation",
    slug: "nirashray-foundation",
    title: "Nirashray Foundation",
    category: "platforms",
    categoryLabel: "Website & Operations Platform",
    year: "2025",
    shortDescription:
      "A connected digital platform combining the foundation’s public website with content management, administrative and member dashboards, payment integration, automated emails, authentication, and dynamic galleries.",
    fullSummary:
      "Nirashray Foundation needed more than a brochure site. We unified their public storytelling, donation checkout, member access, and internal operations into a single maintainable platform.",
    challenge:
      "Public pages, donation tracking, gallery updates, and member communication were scattered across disconnected tools, creating repetitive manual work for the foundation team.",
    solution:
      "Built a cohesive full-stack web platform pairing a fast public site with role-protected admin and member dashboards, integrated payments, dynamic media galleries, and automated email confirmations.",
    capabilities: [
      "Public website & dynamic gallery CMS",
      "Administrative & member dashboards",
      "Payment integration & automated email alerts",
      "Role-based user authentication",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Authentication", "Payments", "Automated Email"],
    metrics: [
      { value: "1", label: "Unified operations platform" },
      { value: "2", label: "Dedicated portals (Admin & Member)" },
      { value: "End-to-end", label: "Build, integration & handover" },
    ],
    image: "/images/home/case-nirashray.jpg",
    featured: true,
  },
  {
    id: "kashi-sanatan-seva",
    title: "Kashi Sanatan Seva",
    category: "platforms",
    categoryLabel: "Web Platform · Hindi-first",
    year: "2025",
    shortDescription:
      "A Hindi-first booking platform for pooja, havan, vivah sanskar, and kundli services. Families browse rituals, review samagri and timing details, and book in minutes—with instant admin alerts.",
    fullSummary:
      "Designed specifically for clarity and trust in Hindi, Kashi Sanatan Seva streamlines how families discover, prepare for, and reserve traditional ceremonies online.",
    challenge:
      "Coordinating ceremony timings, samagri checklists, and family inquiries over phone calls and chat messages slowed bookings and led to missed scheduling details.",
    solution:
      "Engineered a fast, mobile-first Hindi booking flow with clear ritual pages, samagri checklists, structured reservation forms, a focused admin dashboard, and instant transactional email alerts via Resend.",
    capabilities: [
      "Hindi-first service catalog & UX",
      "Samagri & timing breakdown views",
      "Streamlined booking system & admin panel",
      "Instant owner email alerts",
    ],
    stack: ["Next.js", "Supabase", "Resend", "Admin Panel", "Booking System", "Vercel"],
    metrics: [
      { value: "Hindi-first", label: "Mobile-ready booking UX" },
      { value: "4+", label: "Core ceremony categories" },
      { value: "Instant", label: "Owner email notifications" },
    ],
    image: "/images/home/case-kashi-studio.jpg",
    featured: true,
  },
  {
    id: "beats",
    slug: "beats",
    title: "BEATS",
    category: "developer",
    categoryLabel: "Developer Tools",
    year: "2025",
    shortDescription:
      "A developer-focused product that helps engineers transform their GitHub projects and real coding activity into a clean, structured, recruiter-ready resume.",
    fullSummary:
      "BEATS bridges the gap between shipping code and presenting work clearly—turning raw repositories, commit patterns, and project metadata into structured career narratives.",
    challenge:
      "Engineers spend hundreds of hours building software on GitHub yet struggle to translate technical contributions into concise, readable resumes.",
    solution:
      "Created a focused developer workflow that parses repository structure and coding activity, organizes projects by impact, and outputs a structured, editable resume layout.",
    capabilities: [
      "GitHub repository & activity ingestion",
      "Structured project & skill extraction",
      "Clean resume formatting & live preview",
      "Fast developer-first editing workflow",
    ],
    stack: ["TypeScript", "React", "GitHub API", "Structured Export"],
    metrics: [
      { value: "GitHub", label: "Direct activity source" },
      { value: "Structured", label: "Resume-ready output" },
      { value: "Developer-first", label: "Zero-clutter workflow" },
    ],
  },
  {
    id: "ai-career-agent",
    slug: "ai-career-agent",
    title: "AI Career Agent",
    category: "ai",
    categoryLabel: "Applied AI · Workflow System",
    year: "2026",
    shortDescription:
      "An applied AI workflow assistant that evaluates candidate profiles against target roles, highlights concrete skill gaps, and generates tailored preparation steps grounded in user documents.",
    fullSummary:
      "Built to demonstrate calm, practical AI utility—combining document parsing, role criteria matching, and transparent reasoning without black-box fluff.",
    challenge:
      "Generic career prompts produce vague advice disconnected from a candidate’s actual project history and the specific requirements of a target role.",
    solution:
      "Architected a retrieval-backed pipeline that compares uploaded resumes and portfolio notes against structured role expectations to return specific, actionable feedback.",
    capabilities: [
      "Document-grounded profile analysis",
      "Structured role fit & gap mapping",
      "Tailored interview & resume suggestions",
      "Transparent source-backed reasoning",
    ],
    stack: ["Python / Node.js", "RAG Pipeline", "Structured LLM Outputs", "Web UI"],
    metrics: [
      { value: "Grounded", label: "Document-backed feedback" },
      { value: "Structured", label: "Actionable role checklists" },
      { value: "Transparent", label: "Clear reasoning & limits" },
    ],
  },
];
