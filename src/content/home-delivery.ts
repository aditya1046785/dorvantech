export interface EngagementTrack {
  id: string;
  index: string;
  title: string;
  cadence: string;
  description: string;
  items: string[];
}

export interface AudienceGroup {
  id: string;
  index: string;
  title: string;
  summary: string;
  points: string[];
}

export interface GuaranteeItem {
  title: string;
  description: string;
}

export const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: "development",
    index: "01",
    title: "Development",
    cadence: "Project scope",
    description:
      "Planning, design, building, testing, deployment, and complete handover—scoped and agreed upfront before work starts.",
    items: [
      "Requirements & technical plan",
      "UI design & full-stack build",
      "Testing, launch & documentation",
    ],
  },
  {
    id: "managed",
    index: "02",
    title: "Managed services",
    cadence: "Optional",
    description:
      "We look after hosting, domains, databases, deployments, and technical requests so you can focus on running the business.",
    items: [
      "Hosting & domain stewardship",
      "Database & backup oversight",
      "Flexible level of involvement",
    ],
  },
  {
    id: "maintenance",
    index: "03",
    title: "Maintenance plan",
    cadence: "Agreed separately",
    description:
      "Clear, predictable ongoing care covering security updates, bug fixes, and agreed support hours—never bundled blindly.",
    items: [
      "Routine dependency updates",
      "Bug fixes & reliability checks",
      "Priority technical support",
    ],
  },
];

export const AUDIENCE_GROUPS: AudienceGroup[] = [
  {
    id: "businesses",
    index: "01",
    title: "Businesses and organisations",
    summary:
      "Digitise how you work. Whether you have manual processes, disconnected tools, or a website that no longer matches your standards, we build systems you can run comfortably.",
    points: [
      "A website, customer portal, or internal software",
      "Dashboards, workflows, and connected integrations",
      "Optional ongoing management after launch",
    ],
  },
  {
    id: "startups",
    index: "02",
    title: "Startups and founders",
    summary:
      "Move from idea to working product with practical scoping. We help validate the core workflow before you over-invest—and stay flexible as you extend it.",
    points: [
      "An MVP or focused full web application",
      "A technical partner turning requirements into software",
      "Clean architecture ready for future iteration",
    ],
  },
  {
    id: "developers",
    index: "03",
    title: "Developers and tech teams",
    summary:
      "Add focused engineering capacity without heavy agency overhead. We build standalone modules, APIs, dashboards, or AI pipelines to an agreed technical scope.",
    points: [
      "Custom modules and third-party integrations",
      "Backend services, APIs, and admin tooling",
      "Applied AI & RAG components built cleanly",
    ],
  },
];

export const GUARANTEES: GuaranteeItem[] = [
  {
    title: "Scoped to you",
    description:
      "Built around your actual requirements, never forced into an arbitrary package.",
  },
  {
    title: "Clear before we start",
    description:
      "You know what is proposed, included, timed, and priced before development begins.",
  },
  {
    title: "Changes handled openly",
    description:
      "Anything outside the agreed scope is discussed separately—no hidden surprises.",
  },
  {
    title: "Defined ongoing terms",
    description:
      "Hosting, infrastructure, and maintenance always carry clear written terms and costs.",
  },
];
