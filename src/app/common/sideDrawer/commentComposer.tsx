"use client";
import { useEffect, useRef, useState } from "react";
import {
  Bold,
  ChevronDown,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  Strikethrough,
  Underline,
} from "lucide-react";
import { useMentionableBonusComments } from "@/app/hooks/useQueries/bonuses/bonus-comments/useMentionableBonusComments";
import { getInitials } from "@/app/utils/getInitials";

const ToolbarButton = ({ icon: Icon }: { icon: typeof Bold }) => (
  <button
    type="button"
    className="h-7 w-7 flex items-center justify-center rounded-sm text-[#2F2F33] hover:bg-[#E3E3E5] transition-colors"
  >
    <Icon size={14} strokeWidth={2} />
  </button>
);

// Matches an unfinished "@word" ending right at the cursor. Requires the "@"
// to start a word (string start or preceded by whitespace) so things like
// "name@domain.com" don't trigger the mention dropdown.
const MENTION_TRIGGER = /(?:^|\s)@([a-zA-Z0-9._-]*)$/;

interface MentionableUser {
  id: number;
  fullname: string;
  email: string;
}

interface CommentComposerProps {
  bonusId: number | string | null;
  avatarInitials: string;
  placeholder?: string;
  onSubmit: (text: string, mentionIds: number[]) => void;
  variant?: "composer" | "reply";
  onCancel?: () => void;
  autoFocus?: boolean;
}

// Shared by the main "Add a comment" box and the per-comment reply box, so
// the @mention trigger/dropdown/id-tracking logic only lives in one place.
const CommentComposer = ({
  bonusId,
  avatarInitials,
  placeholder = "Add a comment",
  onSubmit,
  variant = "composer",
  onCancel,
  autoFocus = false,
}: CommentComposerProps) => {
  const { data } = useMentionableBonusComments(bonusId);
  const mentionableUsers: MentionableUser[] = data?.data ?? [];

  const [text, setText] = useState("");
  // id -> fullname, for every user inserted as a mention so far. Kept
  // separate from the mentionable list so submit-time validation doesn't
  // depend on that list still being loaded.
  const [mentionedUsers, setMentionedUsers] = useState<Map<number, string>>(
    new Map(),
  );
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingCursorPos = useRef<number | null>(null);

  useEffect(() => {
    if (pendingCursorPos.current !== null && textareaRef.current) {
      textareaRef.current.selectionStart = pendingCursorPos.current;
      textareaRef.current.selectionEnd = pendingCursorPos.current;
      pendingCursorPos.current = null;
    }
  }, [text]);

  const isMentionOpen = mentionQuery !== null;
  const filteredUsers = isMentionOpen
    ? mentionableUsers.filter((user) =>
        user.fullname.toLowerCase().includes(mentionQuery!.toLowerCase()),
      )
    : [];

  const closeMentionMenu = () => {
    setMentionQuery(null);
    setHighlightedIndex(0);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const caret = e.target.selectionStart;
    setText(value);

    const match = MENTION_TRIGGER.exec(value.slice(0, caret));
    if (match) {
      setMentionQuery(match[1]);
      setHighlightedIndex(0);
    } else {
      closeMentionMenu();
    }
  };

  const selectMention = (user: MentionableUser) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const caret = textarea.selectionStart;
    const before = text.slice(0, caret);
    const match = MENTION_TRIGGER.exec(before);
    if (!match) return;

    const triggerStart = before.lastIndexOf("@");
    const insertion = `@${user.fullname} `;
    const nextText = text.slice(0, triggerStart) + insertion + text.slice(caret);

    setMentionedUsers((prev) => new Map(prev).set(user.id, user.fullname));
    setText(nextText);
    pendingCursorPos.current = triggerStart + insertion.length;
    closeMentionMenu();
    textarea.focus();
  };

  const handleSubmit = () => {
    if (!text.trim()) return;
    // Only keep mentions whose "@Fullname" text is still actually present —
    // covers a user inserting a mention and then deleting it by hand.
    const mentionIds = Array.from(mentionedUsers.entries())
      .filter(([, fullname]) => text.includes(`@${fullname}`))
      .map(([id]) => id);

    onSubmit(text.trim(), mentionIds);
    setText("");
    setMentionedUsers(new Map());
    closeMentionMenu();
  };

  const handleCancel = () => {
    setText("");
    setMentionedUsers(new Map());
    closeMentionMenu();
    onCancel?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isMentionOpen && filteredUsers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((i) => (i + 1) % filteredUsers.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((i) => (i - 1 + filteredUsers.length) % filteredUsers.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        selectMention(filteredUsers[highlightedIndex]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        closeMentionMenu();
        return;
      }
    }

    if (variant === "composer" && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const mentionDropdown = isMentionOpen && filteredUsers.length > 0 && (
    <div className="absolute left-0 right-0 top-full mt-1 z-10 bg-white border border-[#E3E3E5] rounded-lg shadow-[0px_4px_12px_0px_rgba(16,24,40,0.08)] max-h-48 overflow-y-auto">
      {filteredUsers.map((user, index) => (
        <button
          key={user.id}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => selectMention(user)}
          className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-colors ${
            index === highlightedIndex ? "bg-[#F7F7F7]" : "hover:bg-[#F7F7F7]"
          }`}
        >
          <div className="size-7 rounded-full bg-[#26547C] text-white flex items-center justify-center text-xs font-medium flex-shrink-0">
            {getInitials(user.fullname)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium text-[#2F2F33] truncate">
              {user.fullname}
            </span>
            <span className="text-xs text-[#71717A] truncate">{user.email}</span>
          </div>
        </button>
      ))}
    </div>
  );

  if (variant === "reply") {
    return (
      <div className="flex flex-col gap-2">
        <div className="relative">
          <div className="bg-white border border-[#E3E3E5] rounded-lg overflow-hidden">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              autoFocus={autoFocus}
              className="w-full h-24 p-4 text-sm font-medium text-[#2F2F33] placeholder:text-[#A0A0A8] resize-none focus:outline-none"
            />
            <div className="px-4 py-3 bg-[#F7F7F7] border-t border-[#E3E3E5] flex items-center gap-1">
              <span className="flex items-center gap-0.5 text-sm text-[#2F2F33] pr-2 mr-1 border-r border-[#E3E3E5]">
                Normal text
                <ChevronDown size={14} strokeWidth={1.5} />
              </span>
              <ToolbarButton icon={Bold} />
              <ToolbarButton icon={Italic} />
              <ToolbarButton icon={Underline} />
              <ToolbarButton icon={Strikethrough} />
              <ToolbarButton icon={List} />
              <ToolbarButton icon={LinkIcon} />
              <ToolbarButton icon={ImageIcon} />
            </div>
          </div>
          {mentionDropdown}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCancel}
            className="px-3 py-1.5 bg-white border border-[#E3E3E5] text-[#2F2F33] text-sm font-semibold rounded-md"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="px-3 py-1.5 bg-[#0E7490] text-white text-sm font-semibold rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Comment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-4">
      <div className="size-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
        {avatarInitials}
      </div>
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="w-full h-24 p-4 bg-white border border-[#E3E3E5] rounded-lg text-sm font-medium text-[#2F2F33] placeholder:text-[#A0A0A8] resize-none focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
        />
        {mentionDropdown}
      </div>
    </div>
  );
};

export default CommentComposer;
