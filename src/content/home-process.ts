export interface ProcessStep {
  id: number;
  index: string;
  title: string;
  optional?: boolean;
  headline: string;
  summary: string;
  weDo: string[];
  yourPart: string[];
  deliverable: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 1,
    index: "01",
    title: "Discover",
    headline: "Discover and understand",
    summary:
      "You tell us about your business, the problem, and the outcome you want. We ask direct questions until we understand the real need—before proposing any technology.",
    weDo: [
      "Ask about your goals, users, and real constraints",
      "Identify what the solution must achieve first",
      "Check existing tools and integrations you already rely on",
    ],
    yourPart: [
      "Explain the business problem in plain language",
      "Share examples of what works or frustrates you today",
      "Clarify what a successful launch looks like",
    ],
    deliverable: "Clear problem summary & recommended approach",
  },
  {
    id: 2,
    index: "02",
    title: "Define",
    headline: "Scope it openly before building",
    summary:
      "We turn the conversation into a written scope covering exact deliverables, milestones, timeline, and pricing—so there are no surprises halfway through.",
    weDo: [
      "Write down every feature and boundary in plain terms",
      "Outline realistic timeline and milestone sequence",
      "Agree on upfront pricing and optional ongoing terms",
    ],
    yourPart: [
      "Review the scope and flag any missing workflows",
      "Confirm priority features for the first launch",
      "Approve the plan to begin development",
    ],
    deliverable: "Written scope, timeline & fixed milestone plan",
  },
  {
    id: 3,
    index: "03",
    title: "Build",
    headline: "Focused milestones you can actually see",
    summary:
      "We design and engineer the system in reviewable increments, sharing live previews as pieces come together so adjustments happen early and calmly.",
    weDo: [
      "Design clear interfaces and underlying architecture",
      "Build frontend, backend, integrations, and AI pipelines",
      "Share working preview links at key milestones",
    ],
    yourPart: [
      "Test milestone previews with fresh eyes",
      "Share content, branding assets, or domain access when ready",
      "Provide consolidated feedback at each review point",
    ],
    deliverable: "Tested staging application ready for sign-off",
  },
  {
    id: 4,
    index: "04",
    title: "Launch",
    headline: "Go live cleanly with full handover",
    summary:
      "We deploy to production, verify forms, payments, emails, and mobile views, and hand over clean documentation and credentials so you always stay in control.",
    weDo: [
      "Configure production hosting, domains, and SSL",
      "Run end-to-end checks on real workflows and devices",
      "Walk your team through admin tools and handover notes",
    ],
    yourPart: [
      "Complete final review and approve production launch",
      "Confirm owner email alerts and payment settings",
      "Keep your credentials stored securely",
    ],
    deliverable: "Live production system & complete handover guide",
  },
  {
    id: 5,
    index: "05",
    title: "Support",
    optional: true,
    headline: "Optional care beyond launch day",
    summary:
      "If you want us to stay on, we offer separate managed hosting or maintenance plans for updates, fixes, and future improvements as your business evolves.",
    weDo: [
      "Keep dependencies, hosting, and backups healthy",
      "Resolve bugs or edge cases quickly",
      "Plan small iterative features when priorities grow",
    ],
    yourPart: [
      "Flag upcoming campaigns, changes, or support requests",
      "Review agreed updates on your preferred cadence",
    ],
    deliverable: "Ongoing reliability & agreed support scope",
  },
];
