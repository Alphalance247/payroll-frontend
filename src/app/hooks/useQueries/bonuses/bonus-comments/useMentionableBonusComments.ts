import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { BonusCommentAuthor } from "./useBonusComments";

export interface MentionableBonusCommentsResponse {
  message: string;
  data: BonusCommentAuthor[];
}

const fetchMentionableBonusComments = async (
  bonusId: number | string,
): Promise<MentionableBonusCommentsResponse> => {
  const res = await axiosInstance.get(
    `/employees/bonuses/bonus/${bonusId}/comments/mentionable`,
  );
  return res.data;
};

/**
 * GET /employees/bonuses/bonus/{bonus_id}/comments/mentionable — the list of
 * people who can be @mentioned while commenting on this bonus record. Small,
 * whole-list response (no search param), so it's fetched once per bonus and
 * filtered client-side as the user types after "@".
 */
export const useMentionableBonusComments = (
  bonusId: number | string | null,
) =>
  useQuery<MentionableBonusCommentsResponse, AxiosError>({
    queryKey: ["bonus-comments-mentionable", bonusId],
    queryFn: () => fetchMentionableBonusComments(bonusId as number | string),
    enabled: !!bonusId,
  });
