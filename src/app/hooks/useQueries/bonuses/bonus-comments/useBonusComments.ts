import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface BonusCommentAuthor {
  id: number;
  fullname: string;
  email: string;
}

export interface BonusCommentItem {
  id: number;
  bonus: number;
  parent: number | null;
  author: BonusCommentAuthor;
  comment: string;
  // The thread GET response nests the full mentioned-user object here, not
  // just an id — unlike the outgoing POST payload, which sends ids only.
  mentions: BonusCommentAuthor[];
  edited: boolean;
  created_at: string;
  created_ago: string;
  updated_at: string;
  is_author: boolean;
  like_count: number;
  liked_by_me: boolean;
  replies: BonusCommentItem[];
}

export interface BonusCommentSummary {
  id: number;
  bonus_type: string;
  bonus_type_label: string;
  amount: number;
  currency: string;
  approved_state: string;
  employee: BonusCommentAuthor;
}

export interface BonusCommentsResponse {
  message: string;
  bonus: BonusCommentSummary;
  data: BonusCommentItem[];
  comment_count: number;
}

const fetchBonusComments = async (
  bonusId: number | string,
): Promise<BonusCommentsResponse> => {
  const res = await axiosInstance.get(
    `/employees/bonuses/bonus/${bonusId}/comments`,
  );
  return res.data;
};

/**
 * GET /employees/bonuses/bonus/{bonus_id}/comments — the comment thread for
 * a single employee's bonus record (used by the per-employee comments side
 * drawer, not the global comments feed).
 */
export const useBonusComments = (
  bonusId: number | string | null,
  enabled = true,
) =>
  useQuery<BonusCommentsResponse, AxiosError>({
    queryKey: ["bonus-comments", bonusId],
    queryFn: () => fetchBonusComments(bonusId as number | string),
    enabled: !!bonusId && enabled,
  });
