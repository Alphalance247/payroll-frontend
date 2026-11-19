import { Trash2, X } from "lucide-react";
import type { Conversation } from "@/types/assistant";

interface AssistantHistoryProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

/** Slide-over list of past conversations, shown on top of the assistant panel. */
const AssistantHistory = ({
  conversations,
  activeId,
  onSelect,
  onDelete,
  onClearAll,
  onClose,
}: AssistantHistoryProps) => {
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
                className="p-1.5 text-sm font-semibold leading-5 text-[#E37915] underline"
              >
                Clear all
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

        {conversations.length === 0 ? (
          <p className="px-4 py-2 text-sm leading-5 text-[#71717A]">
            No history yet.
          </p>
        ) : (
          <ul className="flex-1 overflow-y-auto">
            {conversations.map((conversation) => (
              <li
                key={conversation.id}
                className={`group flex items-center gap-2 border border-[#E3E3E5] px-4 py-2 hover:bg-[#F7F7F7] focus-within:bg-[#F7F7F7] ${
                  conversation.id === activeId ? "bg-[#F7F7F7]" : "bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  className="flex-1 text-left text-sm leading-5 text-[#52525B]"
                >
                  {conversation.title}
                </button>
                <button
                  type="button"
                  aria-label={`Delete "${conversation.title}"`}
                  onClick={() => onDelete(conversation.id)}
                  className="p-1.5 rounded-lg text-[#71717A] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AssistantHistory;
