import type { ChatMessage } from "@/types/assistant";

/**
 * Simulated backend payloads (request/response, no streaming).
 * Replace with the real endpoint once the contract is confirmed.
 */

/** Sample payload from the backend engineer. `createdAt` added: the type requires it. */
export const samplePayrollBreakdown: ChatMessage = {
  id: "msg_123",
  role: "assistant",
  createdAt: "2026-11-17T09:00:00Z",
  status: "complete",
  blocks: [
    { type: "text", content: "Here's the payroll cost breakdown for October:" },
    {
      type: "chart",
      chartType: "pie",
      xKey: "department",
      series: [{ key: "amount", label: "Gross pay" }],
      data: [
        { department: "Engineering", amount: 4200000 },
        { department: "Sales", amount: 2100000 },
      ],
    },
    { type: "text", content: "Engineering accounts for the largest share." },
    { type: "feature_link", label: "Open Payroll Reports", href: "/reports/payroll" },
  ],
};

/** Matches the design: text, breakdown list, sources, and a link button. */
export const sampleBonusesNeedingApproval: ChatMessage = {
  id: "msg_124",
  role: "assistant",
  createdAt: "2026-11-17T09:01:00Z",
  status: "complete",
  blocks: [
    {
      type: "text",
      content:
        "There are currently 8 bonus records awaiting approval, with a combined value of ₦3.6M.",
    },
    { type: "text", content: "Here is the breakdown:" },
    {
      type: "list",
      items: [
        "Fixed Bonus: 3 records",
        "Quarterly Bonus: 2 records",
        "Client-facing Bonus: 2 records",
        "Discretionary Bonus: 1 record",
      ],
    },
    {
      type: "text",
      content:
        "All 8 records have been submitted for approval and are awaiting review by the Product Owner.",
    },
    {
      type: "text",
      content:
        "You can review the pending bonuses to see the employee details, bonus amounts and submission dates.",
    },
    {
      type: "sources",
      sources: [{ label: "Payroll records", href: "/admin/payroll-history" }],
    },
    {
      type: "feature_link",
      label: "View Pending Bonuses",
      href: "/admin/bonuses/pending-approval",
    },
  ],
};

/** Matches the design: headline total with a bar per team, then sources. */
export const sampleBonusSpendByTeam: ChatMessage = {
  id: "msg_129",
  role: "assistant",
  createdAt: "2026-11-17T09:06:00Z",
  status: "complete",
  blocks: [
    {
      type: "breakdown",
      label: "Total bonus expenditure",
      total: { value: 8400000, display: "₦8.4M" },
      items: [
        { label: "Engineering", value: 6400000, display: "₦6.4M" },
        { label: "Advocate", value: 500000, display: "₦0.5M" },
        { label: "Design", value: 750000, display: "₦0.75M" },
        { label: "Marketing", value: 750000, display: "₦0.75M" },
      ],
    },
    {
      type: "sources",
      sources: [{ label: "Payroll records", href: "/admin/payroll-history" }],
    },
  ],
};

/** Table example, so the table renderer can be checked. */
export const sampleBonusRecordsTable: ChatMessage = {
  id: "msg_124b",
  role: "assistant",
  createdAt: "2026-11-17T09:01:30Z",
  status: "complete",
  blocks: [
    { type: "text", content: "There are **3 bonuses** waiting for approval:" },
    {
      type: "table",
      columns: [
        { key: "employee", label: "Employee" },
        { key: "type", label: "Bonus type" },
        { key: "hours", label: "Hours" },
        { key: "amount", label: "Amount", format: "currency" },
        { key: "submitted", label: "Submitted", format: "date" },
      ],
      rows: [
        { employee: "Lanre Ademoye", type: "Client facing bonus", hours: "71.50 h", amount: 200, submitted: "01 Jun 2026" },
        { employee: "Amaka Obi", type: "Referral bonus", hours: "40.00 h", amount: 150, submitted: "03 Jun 2026" },
        { employee: "Tunde Bello", type: "Client facing bonus", hours: null, amount: 320, submitted: "04 Jun 2026" },
      ],
    },
    { type: "feature_link", label: "Open Bonuses", href: "/admin/bonuses/pending-approval", description: "Review and approve pending bonuses" },
  ],
};

export const sampleTeamSpend: ChatMessage = {
  id: "msg_125",
  role: "assistant",
  createdAt: "2026-11-17T09:02:00Z",
  status: "complete",
  blocks: [
    {
      type: "chart",
      chartType: "bar",
      title: "Payroll expenditure by team",
      subtitle: "Total: ₦48.75M",
      currency: "₦",
      xKey: "team",
      series: [{ key: "amount", label: "Payroll" }],
      data: [
        { team: "Advocate", amount: 8200000 },
        { team: "Design", amount: 9800000 },
        { team: "Enterprise Strategy", amount: 6850000 },
        { team: "Operational Excellence", amount: 9400000 },
        { team: "Engineering", amount: 14500000 },
      ],
      summary:
        "Engineering has the highest payroll expenditure, accounting for the largest share of the total.",
      tags: ["Compare with September", "Last updated: 31 October 2026"],
    },
    {
      type: "sources",
      sources: [{ label: "Payroll records", href: "/admin/payroll-history" }],
    },
  ],
};

export const samplePayrollTrend: ChatMessage = {
  id: "msg_126",
  role: "assistant",
  createdAt: "2026-11-17T09:03:00Z",
  status: "complete",
  blocks: [
    {
      type: "chart",
      chartType: "line",
      title: "Total payroll trend",
      subtitle: "July – October 2026",
      currency: "₦",
      xKey: "month",
      series: [{ key: "total", label: "Total payroll" }],
      data: [
        { month: "Jul", total: 42500000 },
        { month: "Aug", total: 44800000 },
        { month: "Sep", total: 46900000 },
        { month: "Oct", total: 48750000 },
      ],
      summary: "Payroll has grown steadily over the last four months.",
      tags: ["Compare with September", "Last updated: 31 October 2026"],
    },
    {
      type: "sources",
      sources: [{ label: "Payroll records", href: "/admin/payroll-history" }],
    },
  ],
};

export const sampleLoansAndTax: ChatMessage = {
  id: "msg_127",
  role: "assistant",
  createdAt: "2026-11-17T09:04:00Z",
  status: "complete",
  blocks: [
    { type: "text", content: "These are the things that need attention:" },
    {
      type: "list",
      ordered: true,
      items: [
        "2 employees have outstanding loans",
        "PAYE for October is pending remittance",
        "1 bonus is awaiting approval",
      ],
    },
    { type: "feature_link", label: "Open Tax", href: "/admin/tax" },
  ],
};

export const sampleErrorReply: ChatMessage = {
  id: "msg_128",
  role: "assistant",
  createdAt: "2026-11-17T09:05:00Z",
  status: "error",
  blocks: [
    { type: "text", content: "Sorry, I couldn't find an answer to that." },
  ],
};

/** Canned replies for the five suggestion chips. */
export const MOCK_REPLIES_BY_PROMPT: Record<string, ChatMessage> = {
  "How has payroll changed?": samplePayrollTrend,
  "Which bonuses need approval?": sampleBonusesNeedingApproval,
  "Show pending bonus records": sampleBonusRecordsTable,
  "How much did each team spend on bonuses?": sampleBonusSpendByTeam,
  "Which teams spend the most?": sampleTeamSpend,
  "Who has outstanding loans?": sampleLoansAndTax,
  "What tax is pending remittance?": sampleLoansAndTax,
};
