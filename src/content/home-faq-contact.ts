export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface NeedOption {
  label: string;
  serviceKey:
    | "website"
    | "custom-software"
    | "ai"
    | "mobile"
    | "dashboard-cms"
    | "integrations"
    | "management"
    | "unsure";
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "understand-tech",
    question: "Do I need to understand the technology?",
    answer:
      "No. Describe your business problem in plain language. We explain options, trade-offs, and architecture without jargon, and write the scope down clearly for you to review before any work starts.",
  },
  {
    id: "hosting-maintenance",
    question: "Are hosting and maintenance included?",
    answer:
      "Initial deployment and handover documentation are included in every build. Ongoing hosting, infrastructure management, and maintenance plans are optional and agreed separately so you only pay for what you actually want.",
  },
  {
    id: "existing-tools",
    question: "Can you work with the tools we already use?",
    answer:
      "Yes. We routinely integrate existing payment gateways, email providers, CRMs, spreadsheets, CMS platforms, and APIs instead of asking your team to replace everything at once.",
  },
  {
    id: "ai-wrong-answers",
    question: "Can an AI system give wrong answers?",
    answer:
      "Language models can make mistakes if left ungrounded. That is why we design AI features around verified source documents (RAG), clear output schemas, confidence boundaries, and human-in-the-loop review wherever accuracy matters.",
  },
  {
    id: "pricing",
    question: "How is a project priced?",
    answer:
      "Pricing depends on the real scope—features, integrations, design depth, and timeline. After our discovery conversation, we send a written scope with clear upfront pricing before you commit.",
  },
  {
    id: "mobile-apps",
    question: "Do you build mobile apps?",
    answer:
      "Yes. Depending on your users and budget, we recommend either a fast mobile-first web application or a dedicated cross-platform mobile app connected to a shared backend.",
  },
  {
    id: "who-work-with",
    question: "Who will I work with?",
    answer:
      "Directly with the founder and person building your project—no account-manager handoffs or lost context from the first conversation through launch and beyond.",
  },
];

export const NEED_OPTIONS: NeedOption[] = [
  { label: "Website or online store", serviceKey: "website" },
  { label: "Custom software", serviceKey: "custom-software" },
  { label: "AI agent or RAG system", serviceKey: "ai" },
  { label: "Mobile app", serviceKey: "mobile" },
  { label: "Dashboard, portal or CMS", serviceKey: "dashboard-cms" },
  { label: "Integrations or automation", serviceKey: "integrations" },
  { label: "Ongoing management", serviceKey: "management" },
  { label: "Not sure yet", serviceKey: "unsure" },
];

export const TIMELINE_OPTIONS: string[] = [
  "Not sure yet",
  "Within 1 month",
  "1–3 months",
  "3–6 months",
  "Flexible",
];

export const NEED_SERVICE_MAP: Record<string, NeedOption["serviceKey"]> =
  Object.fromEntries(NEED_OPTIONS.map((opt) => [opt.label, opt.serviceKey]));
