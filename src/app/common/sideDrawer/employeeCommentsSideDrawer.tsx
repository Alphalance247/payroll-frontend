"use client";
import { useState } from "react";
import { AlertCircle, Heart, Loader2, X } from "lucide-react";

import { FaRegComment } from "react-icons/fa";
import {
  useBonusComments,
  type BonusCommentItem,
} from "@/app/hooks/useQueries/bonuses/bonus-comments/useBonusComments";
import { useBonusCommentQueue } from "@/app/hooks/useQueries/bonuses/bonus-comments/useBonusCommentQueue";
import { useLikeBonusComment } from "@/app/hooks/useQueries/bonuses/bonus-comments/useLikeBonusComment";
import { useMentionableBonusComments } from "@/app/hooks/useQueries/bonuses/bonus-comments/useMentionableBonusComments";
import { useAuth } from "@/app/context/authContext";
import CommentComposer from "./commentComposer";
import { renderMentionedText } from "./mentionText";
import { getInitials } from "@/app/utils/getInitials";

interface ThreadComment {
  id: string;
  authorInitials: string;
  authorName: string;
  mentionedNames: string[];
  text: string;
  timeAgo: string;
  likedByMe: boolean;
  likeCount: number;
}

// A comment's replies come nested from the API — flatten each one right
// after its parent so the (deliberately un-indented) thread UI still shows
// them in the right place.
const flattenComments = (items: BonusCommentItem[]): BonusCommentItem[] =>
  items.flatMap((item) => [item, ...flattenComments(item.replies ?? [])]);

const toThreadComment = (item: BonusCommentItem): ThreadComment => ({
  id: String(item.id),
  authorInitials: getInitials(item?.author?.fullname),
  authorName: item?.author?.fullname,
  text: item.comment,
  timeAgo: item.created_ago,
  likedByMe: item.liked_by_me,
  likeCount: item.like_count,
  mentionedNames: (item.mentions ?? []).map((mention) => mention.fullname),
});

// Same shimmer block used by the Bonus History skeleton
// (src/app/components/bonuses/bonusGridSkeleton.tsx).
const Shimmer = ({ className }: { className: string }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
);

// Same "recent activities" row shape as the Bonus History skeleton — reused
// here so the comments list loads with a consistent skeleton instead of a
// generic spinner.
const CommentsSkeleton = () => (
  <div className="p-6 flex flex-col gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <div
        key={i}
        className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-b-0"
      >
        <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Shimmer className="h-3 w-3/4" />
          <Shimmer className="h-3 w-1/2" />
        </div>
        <Shimmer className="h-3 w-12" />
      </div>
    ))}
  </div>
);

interface EmployeeCommentsSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bonusId: number | string | null;
  employeeName?: string;
}

// Single-employee comment thread, opened from a specific bonus row — not the
// same as the global comments feed (CommentsSideDrawer), which lists
// activity across every employee. This one is scoped to one bonus record.
const EmployeeCommentsSideDrawer = ({
  isOpen,
  onClose,
  bonusId,
}: EmployeeCommentsSideDrawerProps) => {
  const { data, isLoading, isError } = useBonusComments(bonusId, isOpen);
  const { queue, send, retry } = useBonusCommentQueue(bonusId);
  const { mutate: toggleLike } = useLikeBonusComment(bonusId);
  const { data: mentionableData } = useMentionableBonusComments(bonusId);
  const { user } = useAuth();
  const currentUserName = user?.fullname || "You";
  const currentUserInitials = getInitials(currentUserName);
  const [isComposing, setIsComposing] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);

  if (!isOpen) return null;

  const comments = flattenComments(data?.data ?? []).map(toThreadComment);
  const mentionNameById = new Map(
    (mentionableData?.data ?? []).map((person) => [person.id, person.fullname]),
  );
  // Optimistic (not-yet-confirmed) items only carry mentioned-user ids, since
  // that's all the outgoing POST payload sends — resolve those against the
  // mentionable list so the pill still renders before the server responds.
  const resolveMentionNames = (ids: number[]) =>
    ids
      .map((id) => mentionNameById.get(id))
      .filter((name): name is string => Boolean(name));

  const hasComments = comments.length > 0 || queue.length > 0;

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

        {isLoading ? (
          <CommentsSkeleton />
        ) : isError ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <p className="text-sm text-red-600">
              Failed to load comments. Please try again.
            </p>
          </div>
        ) : !hasComments && !isComposing ? (
          /* Empty state — unchanged from before the GET integration */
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
              <div key={comment.id} className="flex flex-col gap-6">
                <div className="flex items-start gap-4">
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
                      <span className="text-sm font-normal leading-5 text-[#2F2F33]">
                        {renderMentionedText(
                          comment.text,
                          comment.mentionedNames,
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setReplyingToId(
                            replyingToId === comment.id ? null : comment.id,
                          )
                        }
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
                        onClick={() =>
                          toggleLike({
                            commentId: Number(comment.id),
                            liked: !comment.likedByMe,
                          })
                        }
                        className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                          comment.likedByMe
                            ? "text-[#DC2626]"
                            : "text-[#71717A] hover:text-[#2F2F33]"
                        }`}
                      >
                        <Heart
                          size={20}
                          strokeWidth={1.5}
                          fill={comment.likedByMe ? "currentColor" : "none"}
                        />
                        {comment.likedByMe ? "Liked" : "Like"}
                      </button>
                    </div>

                    {replyingToId === comment.id && (
                      <CommentComposer
                        bonusId={bonusId}
                        avatarInitials={currentUserInitials}
                        variant="reply"
                        autoFocus
                        onCancel={() => setReplyingToId(null)}
                        onSubmit={(text, mentionIds) => {
                          send(text, Number(comment.id), mentionIds);
                          setReplyingToId(null);
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Optimistic replies to this comment — pending/failed sends
                    that haven't landed in the confirmed list yet. */}
                {queue
                  .filter((item) => item.parent === Number(comment.id))
                  .map((item) => (
                    <div key={item.clientId} className="flex items-start gap-4">
                      <div className="size-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0 opacity-60">
                        {currentUserInitials}
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <span className="text-base font-medium leading-6 text-[#2F2F33]">
                          {currentUserName}
                        </span>
                        <span className="text-sm font-normal leading-5 text-[#2F2F33] opacity-70">
                          {renderMentionedText(
                            item.comment,
                            resolveMentionNames(item.mentions),
                          )}
                        </span>
                        {item.status === "pending" ? (
                          <span className="flex items-center gap-1 text-sm font-medium text-[#71717A]">
                            <Loader2 size={14} className="animate-spin" />
                            Sending…
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 text-sm font-medium">
                            <span className="flex items-center gap-1 text-red-600">
                              <AlertCircle size={14} />
                              Failed to send
                            </span>
                            <button
                              type="button"
                              onClick={() => retry(item.clientId)}
                              className="text-[#E37915] hover:text-[#CF6E13] transition-colors"
                            >
                              Retry
                            </button>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            ))}

            {/* New top-level comments being sent, shown before the composer. */}
            {queue
              .filter((item) => item.parent === 0)
              .map((item) => (
                <div key={item.clientId} className="flex items-start gap-4">
                  <div className="size-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0 opacity-60">
                    {currentUserInitials}
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <span className="text-base font-medium leading-6 text-[#2F2F33]">
                      {currentUserName}
                    </span>
                    <span className="text-sm font-normal leading-5 text-[#2F2F33] opacity-70">
                      {renderMentionedText(
                        item.comment,
                        resolveMentionNames(item.mentions),
                      )}
                    </span>
                    {item.status === "pending" ? (
                      <span className="flex items-center gap-1 text-sm font-medium text-[#71717A]">
                        <Loader2 size={14} className="animate-spin" />
                        Sending…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <span className="flex items-center gap-1 text-red-600">
                          <AlertCircle size={14} />
                          Failed to send
                        </span>
                        <button
                          type="button"
                          onClick={() => retry(item.clientId)}
                          className="text-[#E37915] hover:text-[#CF6E13] transition-colors"
                        >
                          Retry
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              ))}

            {/* Persistent composer for new top-level comments — pressing
                Enter sends it immediately via the optimistic queue. */}
            <CommentComposer
              bonusId={bonusId}
              avatarInitials={currentUserInitials}
              onSubmit={(text, mentionIds) => send(text, 0, mentionIds)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeCommentsSideDrawer;
