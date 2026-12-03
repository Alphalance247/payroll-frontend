import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowUp,
  CirclePlus,
  Maximize2,
  Minimize2,
  Menu,
  Mic,
  Plus,
  X,
} from "lucide-react";
import { LuSparkle } from "react-icons/lu";
import type { ChatMessage } from "@/types/assistant";
import type { AssistantConversationSummary } from "@/app/hooks/useQueries/assistant/useAssistantConversations";
import AssistantMessage from "./assistantMessage";
import AssistantHistory from "./assistantHistory";
import AssistantLoadingState from "./assistantLoadingState";
import AssistantSuggestions from "./assistantSuggestions";
import LoadingState from "@/app/common/loadingState";
import ErrorFetch from "@/app/common/errorFetch";
import {
  ATTACHMENT_ACCEPT,
  AttachmentChips,
  MAX_ATTACHMENTS,
  addAttachments,
} from "./assistantAttachments";

// Tallest the message box grows before it scrolls (~7 lines of text plus its
// padding), so it never pushes the conversation out of view.
const COMPOSER_MAX_HEIGHT = 172;

const iconBtn =
  "size-8 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#F7F7F7] transition-colors";

interface AssistantPanelProps {
  onClose: () => void;
  onBack: () => void;
  onNewChat: () => void;
  /** Docked full-height on the right instead of the floating card. */
  expanded: boolean;
  onToggleExpanded: () => void;
  /** Resend the question behind a failed reply (by the failed message's id). */
  onRetry: (failedMessageId: string) => void;
  messages: ChatMessage[];
  /** Show the loading state for the open conversation. */
  isLoading: boolean;
  /** A request is in flight somewhere, so sending is blocked. */
  isBusy: boolean;
  onSend: (text: string, files?: File[]) => void;
  /** Backend conversation_id of the open conversation (highlighted in History). */
  activeConversationId: string | null;
  onSelectConversation: (conversation: AssistantConversationSummary) => void;
  /** Loading state of a conversation opened from History (null if none). */
  conversationStatus: "loading" | "error" | null;
  onRetryConversation: () => void;
  onClearHistory: () => void;
  isClearingHistory: boolean;
  onDeleteConversation: (conversationId: string) => void;
  deletingConversationId?: string;
}

const AssistantPanel = ({
  onClose,
  onBack,
  onNewChat,
  expanded,
  onToggleExpanded,
  onRetry,
  messages,
  isLoading,
  isBusy,
  onSend,
  activeConversationId,
  onSelectConversation,
  conversationStatus,
  onRetryConversation,
  onClearHistory,
  isClearingHistory,
  onDeleteConversation,
  deletingConversationId,
}: AssistantPanelProps) => {
  const [draft, setDraft] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  // A conversation is open (show back/new-chat and the thread, not the home
  // view) once it has messages or while its history is loading/failed.
  const hasMessages = messages.length > 0 || conversationStatus !== null;
  // Files picked with the + button. Text is still required to send.
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSend = draft.trim().length > 0 && !isBusy;

  const handleFilesPicked = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // allow picking the same file again after removing it
    if (picked.length === 0) return;
    const { files, errors } = addAttachments(attachments, picked);
    setAttachments(files);
    errors.forEach((message) => toast.error(message));
  };

  const removeAttachment = (file: File) =>
    setAttachments((prev) => prev.filter((f) => f !== file));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isLoading]);

  // Auto-grow the textarea with its content, up to COMPOSER_MAX_HEIGHT; past
  // that it scrolls inside. Runs before paint so the height never flickers,
  // and shrinks back to its starting size when the draft is cleared on send.
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto"; // reset so it can shrink as well as grow
    const height = Math.min(el.scrollHeight, COMPOSER_MAX_HEIGHT);
    el.style.height = `${height}px`;
    el.style.overflowY =
      el.scrollHeight > COMPOSER_MAX_HEIGHT ? "auto" : "hidden";
  }, [draft]);

  const send = (text: string) => {
    if (!text.trim() || isBusy) return;
    onSend(text, attachments);
    setDraft("");
    setAttachments([]);
  };

  const goBack = () => {
    setDraft("");
    setAttachments([]);
    onBack();
  };

  const startNewChat = () => {
    setDraft("");
    setAttachments([]);
    onNewChat();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(draft);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Assistant"
      className={`fixed z-[2000] bg-white flex flex-col overflow-hidden ${
        expanded
          ? // Docked to the right, full height under the top bar (~83px tall).
            "top-[83px] bottom-0 right-0 w-[36vw] min-w-[448px] max-w-full border-l border-[#E3E3E5] shadow-[0px_8px_24px_0px_rgba(149,157,165,0.20)]"
          : "bottom-6 right-6 w-[448px] max-w-[calc(100vw-32px)] h-[620px] max-h-[calc(100vh-120px)] rounded-2xl border border-[#E3E3E5] shadow-[0px_8px_24px_0px_rgba(149,157,165,0.20)]"
      }`}
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {hasMessages && (
            <button
              type="button"
              aria-label="Back to assistant home"
              onClick={goBack}
              className={iconBtn}
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <button
            type="button"
            aria-label="History"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen(true)}
            className={iconBtn}
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <LuSparkle size={16} className="text-[#008DAF]" />
            <span className="text-base font-medium leading-6 text-[#2F2F33]">
              Assistant
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {hasMessages && (
            <button
              type="button"
              aria-label="New request"
              onClick={startNewChat}
              className={iconBtn}
            >
              <CirclePlus size={18} />
            </button>
          )}
          <button
            type="button"
            aria-label={expanded ? "Collapse" : "Expand"}
            onClick={onToggleExpanded}
            className={iconBtn}
          >
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button
            type="button"
            aria-label="Close assistant"
            onClick={onClose}
            className={iconBtn}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Body */}
      {hasMessages ? (
        <div className="flex-1 p-4 flex flex-col gap-4 overflow-y-auto">
          {conversationStatus === "loading" && (
            <LoadingState message="Loading conversation..." />
          )}
          {conversationStatus === "error" && (
            <ErrorFetch
              smallWindow
              message="Couldn't load this conversation."
              onRefetch={onRetryConversation}
            />
          )}
          {messages.map((message) => (
            <AssistantMessage
              key={message.id}
              message={message}
              onRetry={() => onRetry(message.id)}
              retryDisabled={isBusy}
            />
          ))}
          {isLoading && <AssistantLoadingState />}
          <div ref={bottomRef} />
        </div>
      ) : (
        <div className="flex-1 p-4 flex flex-col justify-end items-start gap-4 overflow-hidden">
          <p className="text-base leading-6 text-[#3F3F46]">
            What can I help you with?
          </p>
          <AssistantSuggestions onSelect={send} />
        </div>
      )}

      {/* Composer */}
      <div className="px-4 pt-4 pb-2 flex flex-col gap-2">
        <div className="bg-white rounded-xl border border-[#E3E3E5] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.06),0px_1px_3px_0px_rgba(16,24,40,0.10)] overflow-hidden">
          <AttachmentChips files={attachments} onRemove={removeAttachment} />
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Assistant..."
            aria-label="Ask Assistant"
            className="w-full p-4 resize-none text-sm leading-5 text-[#2F2F33] placeholder:text-[#A1A1AA] outline-none"
          />
          <div className="p-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Attach files"
              title="Attach PDF, image, CSV or Excel files (max 10 MB each)"
              onClick={() => fileInputRef.current?.click()}
              disabled={attachments.length >= MAX_ATTACHMENTS}
              className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#F7F7F7] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={20} strokeWidth={1.5} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ATTACHMENT_ACCEPT}
              onChange={handleFilesPicked}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Voice input"
                className="p-1.5 rounded-lg text-[#3F3F46] hover:bg-[#F7F7F7]"
              >
                <Mic size={20} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Send"
                disabled={!canSend}
                onClick={() => send(draft)}
                className={`size-8 flex items-center justify-center rounded-lg text-white transition-colors ${
                  canSend
                    ? "bg-[#E37915] hover:bg-[#CC6C12]"
                    : "bg-[#F6C99B] cursor-not-allowed"
                }`}
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </div>
        </div>
        <p className="text-center text-xs leading-5 text-[#71717A]">
          Assistant can make mistakes. Please verify responses.
        </p>
      </div>

      {historyOpen && (
        <AssistantHistory
          activeId={activeConversationId}
          onSelect={(conversation) => {
            onSelectConversation(conversation);
            setHistoryOpen(false);
          }}
          onClose={() => setHistoryOpen(false)}
          onClearAll={onClearHistory}
          isClearing={isClearingHistory}
          onDelete={onDeleteConversation}
          deletingId={deletingConversationId}
        />
      )}
    </div>
  );
};

export default AssistantPanel;
