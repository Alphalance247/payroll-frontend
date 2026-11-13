import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { BonusCommentItem, BonusCommentsResponse } from "./useBonusComments";

export interface PostBonusCommentPayload {
  comment: string;
  mentions: number[];
  parent: number;
}

const postBonusComment = async (
  bonusId: number | string,
  payload: PostBonusCommentPayload,
): Promise<BonusCommentItem> => {
  const res = await axiosInstance.post(
    `/employees/bonuses/bonus/${bonusId}/comments`,
    payload,
  );
  // The endpoint wraps the created comment as { message, data }, same as the
  // GET responses in this API — the comment itself is the `data` field.
  return res.data.data;
};

// Places a freshly posted comment exactly where it belongs in the cached
// tree: nested under its real parent's `replies` when it's a reply, or
// appended at the top level otherwise. Replies can't just be appended to the
// flat `data` array — that array only holds top-level comments — so the
// optimistic bubble (rendered right after its parent) and the confirmed one
// (which would otherwise land at the very end of the thread) stay in sync.
const insertCommentInTree = (
  items: BonusCommentItem[],
  newComment: BonusCommentItem,
): BonusCommentItem[] => {
  if (!newComment.parent) {
    return [...items, newComment];
  }
  return items.map((item) =>
    item.id === newComment.parent
      ? { ...item, replies: [...(item.replies ?? []), newComment] }
      : item.replies?.length
        ? { ...item, replies: insertCommentInTree(item.replies, newComment) }
        : item,
  );
};

/**
 * POST /employees/bonuses/bonus/{bonus_id}/comments — adds a comment (or a
 * reply, via `parent`) to a single employee's bonus record.
 *
 * The new comment is merged straight into the cached GET response, which is
 * the only update applied — no invalidation/refetch follows. The POST
 * response is already the authoritative record, so a trailing refetch would
 * just risk replacing it with a differently-ordered list a moment later,
 * which is what was causing the confirmed comment to visibly flicker/vanish
 * right after the optimistic one was swapped out.
 *
 * Error feedback is intentionally not a toast here — useBonusCommentQueue
 * surfaces failures inline per-comment with a retry action instead.
 */
export const usePostBonusComment = (bonusId: number | string | null) => {
  const queryClient = useQueryClient();

  return useMutation<BonusCommentItem, AxiosError, PostBonusCommentPayload>({
    mutationFn: (payload) =>
      postBonusComment(bonusId as number | string, payload),
    onSuccess: (newComment) => {
      queryClient.setQueryData<BonusCommentsResponse>(
        ["bonus-comments", bonusId],
        (old) =>
          old
            ? {
                ...old,
                data: insertCommentInTree(old.data, newComment),
                comment_count: old.comment_count + 1,
              }
            : old,
      );
    },
  });
};
