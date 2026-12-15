import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import type { ChatBlock, ChatMessage, MessageFeedback } from "@/types/assistant";
import { useMessageFeedback } from "@/app/hooks/useQueries/assistant/useMessageFeedback";

// Plain-text version of a reply, for the copy button. Values are copied
// exactly as the backend sent them.
const blockToText = (block: ChatBlock): string => {
  switch (block.type) {
    case "text":
      return block.content.replace(/\*\*([^*]+)\*\*/g, "$1");
    case "list":
      return block.items
        .map((item, i) => `${block.ordered ? `${i + 1}.` : "•"} ${item}`)
        .join("\n");
    case "stat":
      return [block.label, block.value, block.caption]
        .filter((part) => part !== undefined && part !== "")
        .join("\n");
    case "table":
      return [block.columns, ...block.rows]
        .map((row) => row.map((cell) => cell ?? "").join("\t"))
        .join("\n");
    case "chart":
      return block.title ?? "";
    case "feature_link":
      return block.label;
    case "sources":
      return `Sources: ${block.sources.map((s) => s.label).join(", ")}`;
    default:
      return "";
  }
};

const messageToText = (message: ChatMessage) =>
  message.blocks.map(blockToText).filter(Boolean).join("\n\n");

const actionBtn =
  "p-1 rounded-md text-[#71717A] hover:bg-[#F7F7F7] hover:text-[#2F2F33] disabled:cursor-not-allowed transition-colors";

/**
 * Thumbs up / thumbs down / copy under a completed assistant reply.
 * Feedback is optimistic: the thumb updates immediately and rolls back if
 * the PATCH fails. Clicking the selected thumb again clears it (null).
 */
const AssistantMessageActions = ({ message }: { message: ChatMessage }) => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMessageFeedback();
  const [feedback, setFeedback] = useState<MessageFeedback>(
    message.feedback ?? null,
  );

  const react = (choice: "up" | "down") => {
    if (isPending) return;
    const previous = feedback;
    const next: MessageFeedback = previous === choice ? null : choice;
    setFeedback(next);

    mutate(
      { messageId: message.id, feedback: next },
      {
        onSuccess: () =>
          // Keep the cached reply in sync so a remount shows the new value.
          queryClient.setQueryData<ChatMessage>(
            ["assistant-message", message.id],
            (cached) => (cached ? { ...cached, feedback: next } : cached),
          ),
        onError: () => {
          setFeedback(previous);
          toast.error("Couldn't save your feedback. Please try again.");
        },
      },
    );
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(messageToText(message));
      toast.success("Copied");
    } catch {
      toast.error("Couldn't copy. Please try again.");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Good response"
        aria-pressed={feedback === "up"}
        onClick={() => react("up")}
        disabled={isPending}
        className={actionBtn}
      >
        <ThumbsUp
          size={16}
          strokeWidth={1.5}
          className={feedback === "up" ? "fill-[#2F2F33] text-[#2F2F33]" : ""}
        />
      </button>
      <button
        type="button"
        aria-label="Bad response"
        aria-pressed={feedback === "down"}
        onClick={() => react("down")}
        disabled={isPending}
        className={actionBtn}
      >
        <ThumbsDown
          size={16}
          strokeWidth={1.5}
          className={feedback === "down" ? "fill-[#2F2F33] text-[#2F2F33]" : ""}
        />
      </button>
      <button
        type="button"
        aria-label="Copy response"
        onClick={copy}
        className={actionBtn}
      >
        <Copy size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
};

export default AssistantMessageActions;
