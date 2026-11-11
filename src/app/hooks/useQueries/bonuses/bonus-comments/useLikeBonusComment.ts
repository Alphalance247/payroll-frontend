import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { BonusCommentItem, BonusCommentsResponse } from "./useBonusComments";

export interface LikeBonusCommentVariables {
  commentId: number;
  liked: boolean;
}

interface LikeBonusCommentContext {
  previous?: BonusCommentsResponse;
}

const likeBonusComment = async (
  bonusId: number | string,
  commentId: number,
) => {
  const res = await axiosInstance.post(
    `/employees/bonuses/bonus/${bonusId}/comments/${commentId}/like`,
  );
  return res.data;
};

const toggleLikeInTree = (
  items: BonusCommentItem[],
  commentId: number,
  liked: boolean,
): BonusCommentItem[] =>
  items.map((item) => {
    if (item.id === commentId) {
      return {
        ...item,
        liked_by_me: liked,
        like_count: item.like_count + (liked ? 1 : -1),
      };
    }
    if (item.replies?.length) {
      return { ...item, replies: toggleLikeInTree(item.replies, commentId, liked) };
    }
    return item;
  });

/**
 * POST /employees/bonuses/bonus/{bonus_id}/comments/{commentId}/like —
 * toggles a like on a single comment (top-level or a nested reply).
 *
 * Optimistic: the like/unlike is applied to the cached thread immediately,
 * before the request resolves. It stays as-is once the server confirms it;
 * if the request fails, the cached tree is rolled back to what it was right
 * before the click.
 */
export const useLikeBonusComment = (bonusId: number | string | null) => {
  const queryClient = useQueryClient();
  const queryKey = ["bonus-comments", bonusId];

  return useMutation<
    unknown,
    AxiosError,
    LikeBonusCommentVariables,
    LikeBonusCommentContext
  >({
    mutationFn: ({ commentId }) =>
      likeBonusComment(bonusId as number | string, commentId),
    onMutate: async ({ commentId, liked }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<BonusCommentsResponse>(queryKey);

      queryClient.setQueryData<BonusCommentsResponse>(queryKey, (old) =>
        old ? { ...old, data: toggleLikeInTree(old.data, commentId, liked) } : old,
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
  });
};
