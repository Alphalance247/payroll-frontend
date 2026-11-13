"use client";
import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { FaRegComment } from "react-icons/fa";
import {
  useBonusCommentsFeed,
  type BonusCommentsFeedEntry,
} from "@/app/hooks/useQueries/bonuses/bonus-comments/useBonusCommentsFeed";
import { renderMentionedText } from "./mentionText";
import { getInitials } from "@/app/utils/getInitials";

interface CommentFeedItem {
  id: string;
  authorInitials: string;
  authorName: string;
  subject: string;
  mentionedMe: boolean;
  mentionedNames: string[];
  message: string;
  forEmployee: string;
  createdAt: string;
  isRead: boolean;
}

const formatAmount = (currency: string, amount: number) =>
  `${currency?.toLowerCase() === "naira" ? "₦" : "$"}${amount}`;

const toCommentFeedItem = (entry: BonusCommentsFeedEntry): CommentFeedItem => ({
  id: String(entry.bonus.id),
  authorInitials: getInitials(entry.latest_comment.author.fullname),
  authorName: entry.latest_comment.author.fullname,
  subject: `${entry.bonus.bonus_type_label} · ${formatAmount(entry.bonus.currency, entry.bonus.amount)}`,
  mentionedMe: entry.mentioned_me,
  mentionedNames: (entry.latest_comment.mentions ?? []).map(
    (mention) => mention.fullname,
  ),
  message: entry.latest_comment.comment,
  forEmployee: entry.bonus.employee.fullname,
  // Left exactly as returned by the API — not reformatted.
  createdAt: entry.latest_comment.created_ago,
  isRead: !entry.has_unread,
});

// Same shimmer block used by the Bonus History skeleton
// (src/app/components/bonuses/bonusGridSkeleton.tsx).
const Shimmer = ({ className }: { className: string }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
);

const FeedSkeleton = () => (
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

type FeedTab = "all" | "unread" | "mentions";

const TABS: { key: FeedTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "mentions", label: "Mentions" },
];

interface CommentsSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenConversation: (bonusId: number, employeeName: string) => void;
}

const CommentsSideDrawer = ({
  isOpen,
  onClose,
  onOpenConversation,
}: CommentsSideDrawerProps) => {
  const [activeTab, setActiveTab] = useState<FeedTab>("all");
  const { data, isLoading, isError } = useBonusCommentsFeed();

  if (!isOpen) return null;

  const feed = (data?.data ?? []).map(toCommentFeedItem);

  const items = feed.filter((item) => {
    if (activeTab === "unread") return !item.isRead;
    if (activeTab === "mentions") return item.mentionedMe;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      <div className="relative w-[550px] max-w-full h-full bg-white shadow-[-5px_0px_10px_0px_rgba(16,24,40,0.08)] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E3E3E5] flex flex-col gap-4">
          <div className="flex items-center justify-between">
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

          <div className="flex items-center gap-2">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3 py-1.5 rounded-2xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#E37915] text-white"
                      : "bg-white border border-[#E3E3E5] text-[#2F2F33] hover:bg-[#F7F7F7]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feed */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <FeedSkeleton />
          ) : isError ? (
            <div className="h-full flex items-center justify-center p-6">
              <p className="text-sm text-red-600">
                Failed to load comments. Please try again.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full p-6 flex flex-col items-center justify-center gap-4">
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
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="px-6 py-5 border-b border-[#E3E3E5] flex justify-between items-start gap-2.5"
              >
                <div className="flex items-start gap-4">
                  <div className="size-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                    {item.authorInitials}
                  </div>
                  <div className="flex flex-col items-start gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-base font-medium leading-6 text-[#2F2F33]">
                        {item.authorName}
                      </span>
                      {!item.isRead && (
                        <span className="size-1.5 bg-[#DC2626] rounded-full" />
                      )}
                    </div>
                    <div className="flex flex-col items-start gap-2">
                      <span className="text-xs font-medium leading-5 text-[#2F2F33]">
                        {item.subject}
                      </span>
                      <div className="flex items-center gap-1 flex-wrap">
                        {item.mentionedMe && (
                          <span className="px-2.5 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] text-sm font-medium rounded-2xl">
                            Mentioned you
                          </span>
                        )}
                        <span className="text-sm font-normal leading-5 text-[#2F2F33]">
                          {renderMentionedText(
                            item.message,
                            item.mentionedNames,
                          )}
                        </span>
                      </div>
                      <span className="text-xs font-medium leading-5 text-[#2F2F33]">
                        For {item.forEmployee}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenConversation(Number(item.id), item.forEmployee)
                        }
                        className="flex items-center gap-1 border-b border-[#CF6E13] text-sm font-medium leading-5 text-[#CF6E13] hover:text-[#B85E10] hover:border-[#B85E10] transition-colors"
                      >
                        Open conversation
                        <ArrowRight size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
                <span className="text-sm font-normal leading-5 text-[#6B7280] flex-shrink-0">
                  {item.createdAt}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentsSideDrawer;
