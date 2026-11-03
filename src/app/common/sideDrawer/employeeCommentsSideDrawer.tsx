"use client";
import { useState } from "react";
import {
  Bold,
  ChevronDown,
  Heart,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  Strikethrough,
  Underline,
  X,
} from "lucide-react";

import { FaRegComment } from "react-icons/fa";

interface ThreadComment {
  id: string;
  authorInitials: string;
  authorName: string;
  mention?: string;
  text: string;
  timeAgo: string;
}

// Dummy thread for simulating the flow — swap for the real bonus comments
// endpoint once it's confirmed.
const INITIAL_THREAD: ThreadComment[] = [
  {
    id: "1",
    authorInitials: "WO",
    authorName: "Wale Olojo",
    mention: "Adebola Adeyemi",
    text: "Please check the tax breakdown",
    timeAgo: "3 mins ago",
  },
  {
    id: "2",
    authorInitials: "AA",
    authorName: "Adebola Adeyemi",
    text: "I have and I have corrected the wrong entries",
    timeAgo: "3 mins ago",
  },
  {
    id: "3",
    authorInitials: "WO",
    authorName: "Wale Olojo",
    mention: "Adebola Adeyemi",
    text: "Please check the tax breakdown",
    timeAgo: "3 mins ago",
  },
];

// Stand-in for the signed-in user composing new comments/replies.
const CURRENT_USER = { initials: "LA", name: "Lanre Ademoye" };

interface EmployeeCommentsSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  employeeName?: string;
}

const ToolbarButton = ({ icon: Icon }: { icon: typeof Bold }) => (
  <button
    type="button"
    className="h-7 w-7 flex items-center justify-center rounded-sm text-[#2F2F33] hover:bg-[#E3E3E5] transition-colors"
  >
    <Icon size={14} strokeWidth={2} />
  </button>
);

// Single-employee comment thread, opened from a specific bonus row — not the
// same as the global comments feed (CommentsSideDrawer), which lists
// activity across every employee. This one is scoped to one bonus record.
const EmployeeCommentsSideDrawer = ({
  isOpen,
  onClose,
}: EmployeeCommentsSideDrawerProps) => {
  const [comments, setComments] = useState<ThreadComment[]>(INITIAL_THREAD);
  const [isComposing, setIsComposing] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  if (!isOpen) return null;

  const addTopLevelComment = () => {
    if (!newCommentText.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        authorInitials: CURRENT_USER.initials,
        authorName: CURRENT_USER.name,
        text: newCommentText.trim(),
        timeAgo: "Just now",
      },
    ]);
    setNewCommentText("");
    setIsComposing(false);
  };

  const addReply = (parentId: string) => {
    if (!replyText.trim()) return;
    setComments((prev) => {
      const index = prev.findIndex((c) => c.id === parentId);
      if (index === -1) return prev;
      const next = [...prev];
      next.splice(index + 1, 0, {
        id: crypto.randomUUID(),
        authorInitials: CURRENT_USER.initials,
        authorName: CURRENT_USER.name,
        text: replyText.trim(),
        timeAgo: "Just now",
      });
      return next;
    });
    setReplyText("");
    setReplyingToId(null);
  };

  const hasComments = comments.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      <div className="relative w-[550px] max-w-full h-full bg-white shadow-[-5px_0px_10px_0px_rgba(16,24,40,0.08)] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E3E3E5] flex items-center justify-between">
          <h2 className="text-lg font-medium leading-7 text-[#2F2F33]">
            Comments
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="size-8 flex items-center justify-center rounded-sm border border-[#E3E3E5] text-[#71717A] hover:bg-[#F7F7F7] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {!hasComments && !isComposing ? (
          /* Empty state */
          <div className="flex-1 p-6 flex flex-col items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-4">
              <FaRegComment size={24} className="text-[#2F2F33]" />
              <div className="flex flex-col items-center gap-2">
                <p className="text-lg font-medium leading-7 text-[#2F2F33]">
                  No conversations yet
                </p>
                <p className="w-96 text-center text-base font-normal leading-6 text-[#71717A]">
                  Comments on employee bonuses will appear here. Open a bonus
                  record to start a conversation with your team.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsComposing(true)}
              className="px-6 py-2 bg-[#E37915] text-white text-sm font-semibold rounded-md"
            >
              Add a comment
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-4">
                <div className="size-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                  {comment.authorInitials}
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-medium leading-6 text-[#2F2F33]">
                      {comment.authorName}
                    </span>
                    <span className="text-sm font-normal leading-5 text-[#71717A]">
                      {comment.timeAgo}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {comment.mention && (
                      <span className="px-2.5 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] text-sm font-medium rounded-2xl">
                        @ {comment.mention}
                      </span>
                    )}
                    <span className="text-sm font-normal leading-5 text-[#2F2F33]">
                      {comment.text}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingToId(
                          replyingToId === comment.id ? null : comment.id,
                        );
                        setReplyText("");
                      }}
                      className="flex items-center gap-1 text-sm font-medium text-[#71717A] hover:text-[#2F2F33] transition-colors"
                    >
                      <FaRegComment size={20} />
                      Reply
                    </button>
                    <span className="text-sm font-medium text-[#D3D3D6]">
                      |
                    </span>
                    <button
                      type="button"
                      className="flex items-center gap-1 text-sm font-medium text-[#71717A] hover:text-[#2F2F33] transition-colors"
                    >
                      <Heart size={20} strokeWidth={1.5} />
                      Like
                    </button>
                  </div>

                  {replyingToId === comment.id && (
                    <div className="flex flex-col gap-2">
                      <div className="bg-white border border-[#E3E3E5] rounded-lg overflow-hidden">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Add a comment"
                          autoFocus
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
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToId(null);
                            setReplyText("");
                          }}
                          className="px-3 py-1.5 bg-white border border-[#E3E3E5] text-[#2F2F33] text-sm font-semibold rounded-md"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => addReply(comment.id)}
                          disabled={!replyText.trim()}
                          className="px-3 py-1.5 bg-[#0E7490] text-white text-sm font-semibold rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Add Comment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Persistent composer for new top-level comments — pressing
                Enter posts it immediately, mirroring how a reply appears. */}
            <div className="flex items-start gap-4">
              <div className="size-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                {CURRENT_USER.initials}
              </div>
              <textarea
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    addTopLevelComment();
                  }
                }}
                placeholder="Add a comment"
                className="flex-1 h-24 p-4 bg-white border border-[#E3E3E5] rounded-lg text-sm font-medium text-[#2F2F33] placeholder:text-[#A0A0A8] resize-none focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeCommentsSideDrawer;
