import { useEffect, useRef } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import ErrorFetch from "@/app/common/errorFetch";
import {
  useAssistantConversations,
  type AssistantConversationSummary,
} from "@/app/hooks/useQueries/assistant/useAssistantConversations";

interface AssistantHistoryProps {
  /** Backend conversation_id of the open conversation, for highlighting. */
  activeId: string | null;
  onSelect: (conversation: AssistantConversationSummary) => void;
  onClose: () => void;
  onClearAll: () => void;
  isClearing: boolean;
  /** Delete one conversation by its backend id. */
  onDelete: (conversationId: string) => void;
  /** Id of the conversation currently being deleted, if any. */
  deletingId?: string;
}

const SkeletonRows = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <li key={i} className="px-4 py-3">
        <div className="h-4 w-3/4 rounded bg-[#F0F0F3] animate-pulse" />
      </li>
    ))}
  </>
);

/** Slide-over list of past conversations, shown on top of the assistant panel. */
const AssistantHistory = ({
  activeId,
  onSelect,
  onClose,
  onClearAll,
  isClearing,
  onDelete,
  deletingId,
}: AssistantHistoryProps) => {
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAssistantConversations();

  const conversations = data?.pages.flatMap((page) => page.data) ?? [];

  // Infinite scroll: load the next page (10 more) when the sentinel at the
  // bottom of the list scrolls into view.
  const listRef = useRef<HTMLUListElement>(null);
  const sentinelRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { root: listRef.current, rootMargin: "80px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="absolute inset-0 z-10">
      {/* Backdrop: clicking outside the list closes it */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/20"
      />

      <div
        role="dialog"
        aria-label="History"
        className="absolute inset-y-0 left-0 w-[384px] max-w-[calc(100%-48px)] bg-white rounded-r-2xl flex flex-col overflow-hidden shadow-[0px_8px_24px_0px_rgba(149,157,165,0.20)]"
      >
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <span className="text-base font-medium leading-6 text-[#2F2F33]">
            History
          </span>
          <div className="flex items-center gap-1">
            {conversations.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                disabled={isClearing}
                className="p-1.5 text-sm font-semibold leading-5 text-[#E37915] underline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isClearing ? "Clearing..." : "Clear all"}
              </button>
            )}
            <button
              type="button"
              aria-label="Close history"
              onClick={onClose}
              className="size-8 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#F7F7F7] transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <ul role="status" aria-label="Loading history" className="flex-1">
            <SkeletonRows count={6} />
          </ul>
        ) : isError ? (
          <ErrorFetch
            smallWindow
            message="Couldn't load your history."
            onRefetch={() => refetch()}
          />
        ) : conversations.length === 0 ? (
          <p className="px-4 py-2 text-sm leading-5 text-[#71717A]">
            No history yet.
          </p>
        ) : (
          <ul ref={listRef} className="flex-1 overflow-y-auto">
            {conversations.map((conversation) => {
              const isDeleting = conversation.id === deletingId;
              return (
                <li
                  key={conversation.id}
                  aria-busy={isDeleting}
                  className={`group flex items-center gap-2 px-4 py-2 hover:bg-[#F7F7F7] focus-within:bg-[#F7F7F7] transition-opacity ${
                    conversation.id === activeId ? "bg-[#F7F7F7]" : "bg-white"
                  } ${isDeleting ? "opacity-50" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(conversation)}
                    disabled={isDeleting}
                    className="flex-1 text-left text-sm leading-5 text-[#52525B] disabled:cursor-not-allowed"
                  >
                    {conversation.title}
                  </button>
                  {/* Shown on hover/keyboard focus; always shown on touch
                      screens, which have no hover. */}
                  <button
                    type="button"
                    aria-label={`Delete "${conversation.title}"`}
                    onClick={() => onDelete(conversation.id)}
                    disabled={isDeleting}
                    className="shrink-0 p-1.5 rounded-lg text-[#71717A] hover:bg-[#E3E3E5] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 disabled:opacity-100 disabled:cursor-not-allowed transition-opacity"
                  >
                    {isDeleting ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : (
                      <Trash2 size={20} strokeWidth={1.5} />
                    )}
                  </button>
                </li>
              );
            })}
            {isFetchingNextPage && <SkeletonRows count={2} />}
            {hasNextPage && (
              <li ref={sentinelRef} aria-hidden="true" className="h-px" />
            )}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AssistantHistory;
