"use client";
import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { FaRegComment } from "react-icons/fa";

interface CommentFeedItem {
  id: string;
  authorInitials: string;
  authorName: string;
  subject: string;
  mention?: string;
  message: string;
  forEmployee: string;
  timeAgo: string;
  isRead: boolean;
}

// Dummy data for testing — this is a feed of comments left across different
// bonus records, not a live conversation. Swap for the real bonus comments
// endpoint once it's confirmed.
const DUMMY_FEED: CommentFeedItem[] = [
  {
    id: "1",
    authorInitials: "AA",
    authorName: "Adebola Adeyemi",
    subject: "Client-facing bonus · $200",
    message: "The hours don't match the bonus calculation.",
    forEmployee: "John Okafor",
    timeAgo: "3 mins ago",
    isRead: false,
  },
  {
    id: "2",
    authorInitials: "AA",
    authorName: "Adebola Adeyemi",
    subject: "Client-facing bonus · $200",
    mention: "Adebola Adeyemi",
    message: "Please check the bonus breakdown",
    forEmployee: "John Okafor",
    timeAgo: "3 mins ago",
    isRead: false,
  },
  {
    id: "3",
    authorInitials: "MO",
    authorName: "Michael Obi",
    subject: "Quarterly bonus · $450",
    message: "Can we confirm this was approved by finance?",
    forEmployee: "Grace Udo",
    timeAgo: "18 mins ago",
    isRead: true,
  },
  {
    id: "4",
    authorInitials: "SC",
    authorName: "Sarah Chen",
    subject: "Discretionary bonus · $120",
    mention: "Michael Obi",
    message: "Please check the tax breakdown",
    forEmployee: "Grace Udo",
    timeAgo: "1 hour ago",
    isRead: true,
  },
  {
    id: "5",
    authorInitials: "AA",
    authorName: "Adebola Adeyemi",
    subject: "Fixed bonus · $300",
    message: "This figure looks off compared to last quarter.",
    forEmployee: "Lanre Ademoye",
    timeAgo: "2 hours ago",
    isRead: true,
  },
  {
    id: "6",
    authorInitials: "MO",
    authorName: "Michael Obi",
    subject: "Client-facing bonus · $200",
    mention: "Sarah Chen",
    message: "Please review before we submit for approval",
    forEmployee: "John Okafor",
    timeAgo: "1 day ago",
    isRead: true,
  },
];

type FeedTab = "all" | "unread" | "mentions";

const TABS: { key: FeedTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "mentions", label: "Mentions" },
];

interface CommentsSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CommentsSideDrawer = ({ isOpen, onClose }: CommentsSideDrawerProps) => {
  const [activeTab, setActiveTab] = useState<FeedTab>("all");

  if (!isOpen) return null;

  const items = DUMMY_FEED.filter((item) => {
    if (activeTab === "unread") return !item.isRead;
    if (activeTab === "mentions") return !!item.mention;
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
          {items.length === 0 ? (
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
                        {item.mention && (
                          <span className="px-2.5 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] text-sm font-medium rounded-2xl">
                            @ {item.mention}
                          </span>
                        )}
                        <span className="text-sm font-normal leading-5 text-[#2F2F33]">
                          {item.message}
                        </span>
                      </div>
                      <span className="text-xs font-medium leading-5 text-[#2F2F33]">
                        For {item.forEmployee}
                      </span>
                      <span className="flex items-center gap-1 border-b border-[#CF6E13] text-sm font-medium leading-5 text-[#CF6E13]">
                        Open conversation
                        <ArrowRight size={14} strokeWidth={1.5} />
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-sm font-normal leading-5 text-[#6B7280] flex-shrink-0">
                  {item.timeAgo}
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
