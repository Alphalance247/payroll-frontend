import Link from "next/link";
import type { ChatBlock, ChatMessage } from "@/types/assistant";
import { resolveFeatureLink } from "./data/knowledgeBase";
import AssistantChart from "./assistantChart";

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
}) => {
  const link = resolveFeatureLink(block);
  if (!link) return null;

  return (
    <Link
      href={link.href}
      title={link.description}
      className="self-start rounded-lg border border-[#E3E3E5] bg-white px-3 py-2 text-sm font-medium leading-5 text-[#2F2F33] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.06)] hover:bg-[#F7F7F7] transition-colors"
    >
      {link.label}
    </Link>
  );
};

const BreakdownBlock = ({
  block,
}: {
  block: Extract<ChatBlock, { type: "breakdown" }>;
}) => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
      <span className="text-xs leading-5 text-[#52525B]">{block.label}</span>
      <span className="text-xl font-semibold leading-7 text-[#2F2F33]">
        {block.total.display}
      </span>
    </div>
    <ul className="flex flex-col gap-4">
      {block.items.map((item) => {
        const percent =
          block.total.value > 0
            ? Math.min(100, Math.max(0, (item.value / block.total.value) * 100))
            : 0;
        return (
          <li key={item.label} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 text-xs leading-5">
              <span className="text-[#3F3F46]">{item.label}</span>
              <span className="text-[#3F3F46]">{item.display}</span>
            </div>
            <div className="h-1 w-full rounded-full bg-[#E3E3E5]">
              <div
                className="h-1 rounded-full bg-[#0B5C73]"
                style={{ width: `${percent}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  </div>
);

const SourcesBlock = ({
  block,
}: {
  block: Extract<ChatBlock, { type: "sources" }>;
}) => (
  <p className="text-sm leading-5 text-[#3F3F46]">
    Sources:{" "}
    {block.sources.map((source, i) => {
      // Only link to routes the knowledge base knows; otherwise plain text.
      const link = source.href
        ? resolveFeatureLink({ label: source.label, href: source.href })
        : null;
      return (
        <span key={`${source.label}-${i}`}>
          {i > 0 && ", "}
          {link ? (
            <Link
              href={link.href}
              className="font-medium text-[#E37915] hover:underline"
            >
              {source.label}
            </Link>
          ) : (
            <span className="font-medium">{source.label}</span>
          )}
        </span>
      );
    })}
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
                {block.columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-3 py-2 font-medium whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-[#E3E3E5]">
                  {block.columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-3 py-2 whitespace-nowrap text-[#2F2F33]"
                    >
                      {row[col.key] ?? "—"}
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

    case "breakdown":
      return <BreakdownBlock key={index} block={block} />;

    case "sources":
      return <SourcesBlock key={index} block={block} />;

    default:
      // Unknown block type from the backend: render nothing rather than crash.
      return null;
  }
};

const AssistantMessage = ({ message }: { message: ChatMessage }) => {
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

  return (
    <div className="flex flex-col gap-3">
      {message.blocks.map(renderBlock)}
    </div>
  );
};

export default AssistantMessage;
