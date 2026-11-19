export type ChatBlock =
  | { type: "text"; content: string } // markdown
  | { type: "list"; ordered?: boolean; items: string[] }
  | {
      type: "table";
      columns: {
        key: string;
        label: string;
        format?: "currency" | "date" | "number" | "text";
      }[];
      rows: Record<string, string | number | null>[];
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
      // A headline total with a bar per item (e.g. spend by team).
      // `display` strings arrive pre-formatted and are shown as-is; `value`
      // is numeric and only used to size the bars.
      type: "breakdown";
      label: string;
      total: { value: number; display: string };
      items: { label: string; value: number; display: string }[];
    }
  | { type: "sources"; sources: { label: string; href?: string }[] }; // where the answer's records came from

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  blocks: ChatBlock[];
  createdAt: string;
  status?: "pending" | "complete" | "error";
}

/** A saved chat shown in the History panel. `title` is the first question asked. */
export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}
