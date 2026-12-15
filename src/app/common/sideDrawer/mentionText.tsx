const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Renders a comment's text with any @mentions swapped for the blue pill used
 * across the bonus comments UI. Mentions aren't a separate structure within
 * the message — the composer inserts "@Fullname" straight into the text — so
 * this just splits the string wherever one of the given names actually
 * appears as "@Name" and wraps those pieces in the pill.
 */
export const renderMentionedText = (text: string, names: string[]) => {
  if (names.length === 0) return text;

  const pattern = new RegExp(`(@(?:${names.map(escapeRegExp).join("|")}))`, "g");

  return text.split(pattern).map((part, index) =>
    names.some((name) => part === `@${name}`) ? (
      <span
        key={index}
        className="inline-flex px-2.5 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] text-sm font-medium rounded-2xl"
      >
        @ {part.slice(1)}
      </span>
    ) : (
      part
    ),
  );
};
