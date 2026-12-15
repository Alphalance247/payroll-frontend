import Link from "next/link";
import { RotateCw } from "lucide-react";
import type { ChatBlock, ChatMessage } from "@/types/assistant";
import AssistantChart from "./assistantChart";
import AssistantLoadingState from "./assistantLoadingState";
import AssistantMessageActions from "./assistantMessageActions";
import { useAssistantMessage } from "@/app/hooks/useQueries/assistant/useAssistantMessage";

/** Minimal inline markdown: **bold** only. Full markdown is still to be decided. */
const renderInline = (content: string) =>
  content.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );

const FeatureLinkBlock = ({
  block,
}: {
  block: Extract<ChatBlock, { type: "feature_link" }>;
}) => (
  // The backend's href is used as-is.
  <Link
    href={block.href}
    title={block.description}
    className="self-start rounded-lg border border-[#E3E3E5] bg-white px-3 py-2 text-sm font-medium leading-5 text-[#2F2F33] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.06)] hover:bg-[#F7F7F7] transition-colors"
  >
    {block.label}
  </Link>
);

const SourcesBlock = ({
  block,
}: {
  block: Extract<ChatBlock, { type: "sources" }>;
}) => (
  <p className="text-sm leading-5 text-[#3F3F46]">
    Sources:{" "}
    {block.sources.map((source, i) => (
      <span key={`${source.label}-${i}`}>
        {i > 0 && ", "}
        {/* Linked when the backend sends an href; plain text otherwise. */}
        {source.href ? (
          <Link
            href={source.href}
            className="font-medium text-[#E37915] hover:underline"
          >
            {source.label}
          </Link>
        ) : (
          <span className="font-medium">{source.label}</span>
        )}
      </span>
    ))}
  </p>
);

const renderBlock = (block: ChatBlock, index: number) => {
  switch (block.type) {
    case "text":
      return (
        <p key={index} className="text-sm leading-5 text-[#3F3F46]">
          {renderInline(block.content)}
        </p>
      );

    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          key={index}
          className={`pl-5 text-sm leading-5 text-[#3F3F46] space-y-1 ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </Tag>
      );
    }

    case "table":
      return (
        <div
          key={index}
          className="overflow-x-auto rounded-lg border border-[#E3E3E5]"
        >
          <table className="w-full min-w-max text-left text-xs">
            <thead className="bg-[#F7F7F7] text-[#71717A]">
              <tr>
                {block.columns.map((col, i) => (
                  <th
                    key={i}
                    className="px-3 py-2 font-medium whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-[#E3E3E5]">
                  {/* Rows are matched to columns by position. */}
                  {block.columns.map((_, i) => (
                    <td
                      key={i}
                      className="px-3 py-2 whitespace-nowrap text-[#2F2F33]"
                    >
                      {row[i] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "chart":
      return <AssistantChart key={index} block={block} />;

    case "feature_link":
      return <FeatureLinkBlock key={index} block={block} />;

    case "sources":
      return <SourcesBlock key={index} block={block} />;

    case "stat":
      return (
        <div key={index} className="flex flex-col gap-1">
          {block.label && (
            <span className="text-sm leading-5 text-[#3F3F46]">
              {block.label}
            </span>
          )}
          <span className="text-xl font-semibold leading-7 text-[#2F2F33]">
            {block.value}
          </span>
          {block.caption && (
            <span className="text-sm leading-5 text-[#52525B]">
              {block.caption}
            </span>
          )}
        </div>
      );

    default:
      // Unknown block type from the backend: render nothing rather than crash.
      return null;
  }
};

const FailedReply = ({
  message = "Couldn't get a response. Check your connection and try again.",
  onRetry,
  disabled,
}: {
  message?: string;
  onRetry?: () => void;
  disabled?: boolean;
}) => (
  <div role="alert" className="flex flex-col items-start gap-2">
    <p className="text-sm leading-5 text-[#3F3F46]">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E3E5] bg-white px-3 py-1.5 text-sm font-medium leading-5 text-[#2F2F33] hover:bg-[#F7F7F7] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <RotateCw size={14} />
        Retry
      </button>
    )}
  </div>
);

const AssistantBlocks = ({ message }: { message: ChatMessage }) => (
  <div className="flex flex-col gap-3">{message.blocks.map(renderBlock)}</div>
);

/**
 * A reply whose content isn't here yet. Polls GET /assistant/messages/{id}
 * while its status is "processing", showing the latest steps meanwhile, and
 * renders the blocks once they arrive.
 */
const PendingReply = ({
  message,
  onRetry,
  retryDisabled,
}: {
  message: ChatMessage;
  onRetry?: () => void;
  retryDisabled?: boolean;
}) => {
  const { data, isError, isFetching, refetch } = useAssistantMessage(
    message.id,
  );
  const latest = data ?? message;

  // Fetching the reply failed (e.g. network): just try fetching it again.
  if (isError && latest.status !== "failed") {
    return <FailedReply onRetry={() => refetch()} disabled={isFetching} />;
  }
  // The backend reports the reply itself failed: resend the question.
  if (latest.status === "failed") {
    return (
      <FailedReply
        message="Something went wrong while preparing this response."
        onRetry={onRetry}
        disabled={retryDisabled}
      />
    );
  }
  if (!latest.blocks?.length) {
    return <AssistantLoadingState steps={latest.steps} />;
  }
  return <CompletedReply message={latest} />;
};

/** A finished assistant reply: its blocks plus the feedback/copy actions. */
const CompletedReply = ({ message }: { message: ChatMessage }) => (
  <div className="flex flex-col gap-3">
    <AssistantBlocks message={message} />
    <AssistantMessageActions message={message} />
  </div>
);

const AssistantMessage = ({
  message,
  onRetry,
  retryDisabled,
}: {
  message: ChatMessage;
  /** Resend the question behind this reply when it failed. */
  onRetry?: () => void;
  retryDisabled?: boolean;
}) => {
  if (message.role === "assistant") {
    if (message.status === "failed" && message.blocks.length === 0) {
      return <FailedReply onRetry={onRetry} disabled={retryDisabled} />;
    }
    // From the POST: the reply exists but its content comes later.
    if (message.blocks.length === 0) {
      return (
        <PendingReply
          message={message}
          onRetry={onRetry}
          retryDisabled={retryDisabled}
        />
      );
    }
  }

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-xl bg-[#F7F7F7] px-3 py-2 text-sm leading-5 text-[#2F2F33] whitespace-pre-wrap">
          {message.blocks.map((block) =>
            block.type === "text" ? block.content : null,
          )}
        </div>
      </div>
    );
  }

  return <CompletedReply message={message} />;
};

export default AssistantMessage;
