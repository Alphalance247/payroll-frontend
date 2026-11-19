/**
 * Static knowledge base of admin features the assistant can point users to.
 * Every `href` is a real route under src/app/admin. Mock `feature_link`
 * blocks should only use hrefs from this list.
 */
export interface AssistantFeature {
  id: string;
  title: string;
  description: string;
  href: string;
  keywords: string[];
}

export const ASSISTANT_KNOWLEDGE_BASE: AssistantFeature[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Overview of payroll activity and key numbers.",
    href: "/admin",
    keywords: ["home", "overview", "summary"],
  },
  {
    id: "run-payroll",
    title: "Run Payroll",
    description: "Start, review, approve and process a payroll run.",
    href: "/admin/run-payroll",
    keywords: ["payroll", "pay", "salary", "process payment", "approve payroll"],
  },
  {
    id: "payroll-history",
    title: "Payroll History",
    description: "Past payroll runs and their details.",
    href: "/admin/payroll-history",
    keywords: ["payroll", "history", "past payroll", "previous"],
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Payroll cost trends and breakdowns.",
    href: "/admin/analytics",
    keywords: [
      "analytics",
      "cost",
      "spend",
      "trend",
      "breakdown",
      "report",
      "payroll report",
    ],
  },
  {
    id: "employee-management",
    title: "Employee Management",
    description: "Employee records and profiles.",
    href: "/admin/employee-management",
    keywords: ["employee", "staff", "people", "profile"],
  },
  {
    id: "team-management",
    title: "Team Management",
    description: "Teams and their members.",
    href: "/admin/employee-management/team-management",
    keywords: ["team", "department", "group"],
  },
  {
    id: "employee-onboarding",
    title: "Employee Onboarding",
    description: "Add and onboard new employees.",
    href: "/admin/employee-onboarding",
    keywords: ["onboarding", "new hire", "add employee"],
  },
  {
    id: "bonuses",
    title: "Bonuses",
    description: "Bonus records, including those pending approval.",
    href: "/admin/bonuses",
    keywords: ["bonus", "bonuses", "approval", "pending approval"],
  },
  {
    id: "loan",
    title: "Loans",
    description: "Employee loan requests and outstanding balances.",
    href: "/admin/loan",
    keywords: ["loan", "loans", "outstanding", "balance", "repayment"],
  },
  {
    id: "leave-management",
    title: "Leave Management",
    description: "Leave requests and leave history.",
    href: "/admin/leave-management",
    keywords: ["leave", "time off", "vacation", "holiday"],
  },
  {
    id: "tax",
    title: "Tax",
    description: "Tax periods, records and remittance.",
    href: "/admin/tax",
    keywords: ["tax", "remittance", "paye", "pending tax"],
  },
  {
    id: "compliance",
    title: "Compliance",
    description: "Compliance items and their status.",
    href: "/admin/compliance",
    keywords: ["compliance", "pension", "regulation"],
  },
  {
    id: "time-sheet",
    title: "Time Sheet",
    description: "Employee time sheets and hours.",
    href: "/admin/time-sheet",
    keywords: ["timesheet", "time sheet", "hours"],
  },
  {
    id: "request",
    title: "Requests",
    description: "Employee requests awaiting action.",
    href: "/admin/request",
    keywords: ["request", "requests", "approval"],
  },
  {
    id: "holiday-calendar",
    title: "Holiday Calendar",
    description: "Public and company holidays.",
    href: "/admin/holiday-calendar",
    keywords: ["holiday", "calendar"],
  },
  {
    id: "storage",
    title: "Storage",
    description: "Stored documents and files.",
    href: "/admin/storage",
    keywords: ["documents", "files", "storage"],
  },
  {
    id: "settings",
    title: "Settings",
    description: "Company info, payroll settings, permissions, integrations and billing.",
    href: "/admin/settings",
    keywords: ["settings", "permissions", "integrations", "billing", "audit logs"],
  },
];

/** Finds the feature whose keywords best match free text (longest keyword hits win). */
export const findFeatureForText = (text: string): AssistantFeature | null => {
  const haystack = text.toLowerCase();
  let best: AssistantFeature | null = null;
  let bestScore = 0;

  for (const feature of ASSISTANT_KNOWLEDGE_BASE) {
    const score = feature.keywords.reduce(
      (total, keyword) =>
        haystack.includes(keyword) ? total + keyword.length : total,
      0,
    );
    if (score > bestScore) {
      best = feature;
      bestScore = score;
    }
  }

  return best;
};

export interface ResolvedFeatureLink {
  href: string;
  label: string;
  description?: string;
}

/**
 * Checks a backend `feature_link` against the knowledge base so the UI never
 * links to a route that doesn't exist.
 * 1. href is a known feature, or a sub-route of one -> keep the backend's href.
 * 2. otherwise match on the label -> use the knowledge base href.
 * 3. no match -> null (caller renders nothing).
 */
export const resolveFeatureLink = (link: {
  label: string;
  href: string;
  description?: string;
}): ResolvedFeatureLink | null => {
  const path = link.href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

  // "/admin" (dashboard) only matches exactly, otherwise it would be a prefix
  // of every admin route and accept made-up paths.
  const known = ASSISTANT_KNOWLEDGE_BASE.some(
    (feature) =>
      path === feature.href ||
      (feature.href !== "/admin" && path.startsWith(`${feature.href}/`)),
  );
  if (known) {
    return { href: link.href, label: link.label, description: link.description };
  }

  const byLabel = findFeatureForText(link.label);
  if (!byLabel) return null;

  return {
    href: byLabel.href,
    label: link.label,
    description: link.description ?? byLabel.description,
  };
};
