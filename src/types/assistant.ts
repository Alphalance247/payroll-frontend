export type ChatBlock =
  | { type: "text"; content: string } // markdown
  | { type: "list"; ordered?: boolean; items: string[] }
  | {
      // Confirmed shape: header labels, and rows as arrays matched to the
      // columns by position. Values arrive pre-formatted ("232,054.10") and
      // are shown as-is.
      type: "table";
      columns: string[];
      rows: (string | number | null)[][];
    }
  | {
      type: "chart";
      chartType: "bar" | "pie" | "line";
      title?: string;
      subtitle?: string; // pre-formatted, e.g. "Total: ₦48.75M"
      summary?: string; // short takeaway shown under the chart
      tags?: string[]; // small chips under the chart, e.g. "Last updated: ..."
      currency?: string; // symbol prefixed to axis/tooltip values, e.g. "₦"
      xKey: string;
      series: { key: string; label: string }[];
      data: Record<string, string | number>[];
    }
  | { type: "feature_link"; label: string; href: string; description?: string } // "go to this feature"
  | {
      // A single headline figure, e.g. "Total employees / 248 / Across all
      // teams · As of 31 October 2026". NOT CONFIRMED: field names assumed
      // from the design; verify against a real `stat` block. `value` arrives
      // pre-formatted ("₦48,750,000") and is shown as-is.
      type: "stat";
      label?: string;
      value: string | number;
      caption?: string;
    }
  | { type: "sources"; sources: { label: string; href?: string }[] }; // where the answer's records came from

/** A user's reaction to an assistant reply; null = none given. */
export type MessageFeedback = "up" | "down" | null;

/** A background step shown while the reply is being prepared, e.g. "Understanding your request...". */
export interface ChatMessageStep {
  key: string;
  label: string;
  state: string; // seen: "active". Other values not confirmed yet.
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  blocks: ChatBlock[];
  createdAt: string;
  // "processing" while the reply is being prepared (blocks empty, steps
  // show progress). Final statuses not fully confirmed yet.
  status?: "processing" | "complete" | "failed";
  steps?: ChatMessageStep[];
  feedback?: MessageFeedback;
}

/** A saved chat shown in the History panel. `title` is the first question asked. */
export interface Conversation {
  id: string;
  /** The backend's conversation_id, set once the first POST succeeds. */
  conversationId?: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}
