import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { BonusCommentAuthor } from "./useBonusComments";

export interface BonusCommentsFeedBonus {
  id: number;
  bonus_type: string;
  bonus_type_label: string;
  amount: number;
  currency: string;
  approved_state: string;
  employee: BonusCommentAuthor;
}

export interface BonusCommentsFeedLatestComment {
  id: number;
  bonus: number;
  parent: number | null;
  author: BonusCommentAuthor;
  comment: string;
  // Same shape as the thread GET response — the full mentioned-user object,
  // not just an id.
  mentions: BonusCommentAuthor[];
  edited: boolean;
  created_at: string;
  updated_at: string;
  created_ago: string;
  is_author: boolean;
  like_count: number;
  liked_by_me: boolean;
}

export interface BonusCommentsFeedEntry {
  bonus: BonusCommentsFeedBonus;
  latest_comment: BonusCommentsFeedLatestComment;
  comment_count: number;
  unread_count: number;
  has_unread: boolean;
  mentioned_me: boolean;
}

export interface BonusCommentsFeedCounts {
  all: number;
  unread: number;
  mentions: number;
}

export interface BonusCommentsFeedPagination {
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface BonusCommentsFeedResponse {
  message: string;
  data: BonusCommentsFeedEntry[];
  counts: BonusCommentsFeedCounts;
  pagination: BonusCommentsFeedPagination;
}

export interface BonusCommentsFeedParams {
  page?: number;
  page_size?: number;
}

const fetchBonusCommentsFeed = async (
  params: BonusCommentsFeedParams,
): Promise<BonusCommentsFeedResponse> => {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.page_size !== undefined)
    query.set("page_size", String(params.page_size));

  const qs = query.toString();
  const res = await axiosInstance.get(
    `/employees/bonuses/comments${qs ? `?${qs}` : ""}`,
  );
  return res.data;
};

/**
 * GET /employees/bonuses/comments — one entry per bonus record that has
 * comments, each carrying only its latest comment. This powers the global
 * comments feed drawer (CommentsSideDrawer); the full thread for a single
 * bonus comes from useBonusComments instead.
 */
export const useBonusCommentsFeed = (params: BonusCommentsFeedParams = {}) =>
  useQuery<BonusCommentsFeedResponse, AxiosError>({
    queryKey: ["bonus-comments-feed", params],
    queryFn: () => fetchBonusCommentsFeed(params),
  });
