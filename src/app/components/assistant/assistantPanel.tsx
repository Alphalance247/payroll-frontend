import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  ArrowUp,
  CirclePlus,
  Gift,
  Landmark,
  Mail,
  Maximize2,
  Minimize2,
  Menu,
  Mic,
  Plus,
  Users,
  X,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { LuSparkle } from "react-icons/lu";
import type { ChatMessage, Conversation } from "@/types/assistant";
import AssistantMessage from "./assistantMessage";
import AssistantHistory from "./assistantHistory";
import AssistantLoadingState from "./assistantLoadingState";

const SUGGESTIONS: { label: string; icon: LucideIcon }[] = [
  { label: "How has payroll changed?", icon: Landmark },
  { label: "Which bonuses need approval?", icon: Gift },
  { label: "Which teams spend the most?", icon: Users },
  { label: "Who has outstanding loans?", icon: Mail },
  { label: "What tax is pending remittance?", icon: FileText },
];

const iconBtn =
  "size-8 flex items-center justify-center rounded-lg text-[#71717A] hover:bg-[#F7F7F7] transition-colors";

interface AssistantPanelProps {
  onClose: () => void;
  onBack: () => void;
  onNewChat: () => void;
  messages: ChatMessage[];
  /** Show the loading state for the open conversation. */
  isLoading: boolean;
  /** A request is in flight somewhere, so sending is blocked. */
  isBusy: boolean;
  onSend: (text: string) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearHistory: () => void;
}

const AssistantPanel = ({
  onClose,
  onBack,
  onNewChat,
  messages,
  isLoading,
  isBusy,
  onSend,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onClearHistory,
}: AssistantPanelProps) => {
  const [draft, setDraft] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasMessages = messages.length > 0;
  const canSend = draft.trim().length > 0 && !isBusy;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isLoading]);

  const send = (text: string) => {
    if (!text.trim() || isBusy) return;
    onSend(text);
    setDraft("");
  };

  const goBack = () => {
    setDraft("");
    onBack();
  };

  const startNewChat = () => {
    setDraft("");
    onNewChat();
  };

  const handleKeyDown =(e: KeyboardEvent<HTMLTextAreaElement>) => {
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
            onClick={() => setExpanded((open) => !open)}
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
          {messages.map((message) => (
            <AssistantMessage key={message.id} message={message} />
          ))}
          {isLoading && <AssistantLoadingState />}
          <div ref={bottomRef} />
        </div>
      ) : (
        <div className="flex-1 p-4 flex flex-col justify-end items-start gap-4 overflow-hidden">
          <p className="text-base leading-6 text-[#3F3F46]">
            What can I help you with?
          </p>
          <div className="flex flex-col items-start gap-2">
            {SUGGESTIONS.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => send(label)}
                className="pl-2 pr-3 py-2 bg-[#F7F7F7] rounded-lg inline-flex items-center gap-3 text-left"
              >
                <Icon size={20} strokeWidth={1.5} className="text-[#3F3F46]" />
                <span className="text-sm leading-5 text-[#3F3F46]">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer */}
      <div className="px-4 pt-4 pb-2 flex flex-col gap-2">
        <div className="bg-white rounded-xl border border-[#E3E3E5] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.06),0px_1px_3px_0px_rgba(16,24,40,0.10)] overflow-hidden">
          <textarea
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
              aria-label="Add attachment"
              className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#F7F7F7]"
            >
              <Plus size={20} strokeWidth={1.5} />
            </button>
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
          conversations={conversations}
          activeId={activeConversationId}
          onSelect={(id) => {
            onSelectConversation(id);
            setHistoryOpen(false);
          }}
          onDelete={onDeleteConversation}
          onClearAll={onClearHistory}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </div>
  );
};

export default AssistantPanel;
