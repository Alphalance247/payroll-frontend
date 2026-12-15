import { useState } from "react";
import {
  usePostBonusComment,
  type PostBonusCommentPayload,
} from "./usePostBonusComment";

export type OptimisticCommentStatus = "pending" | "failed";

export interface OptimisticComment {
  clientId: string;
  comment: string;
  mentions: number[];
  parent: number;
  status: OptimisticCommentStatus;
}

/**
 * Optimistic send queue for bonus comments. Each submitted comment is
 * tracked independently by a client-generated id — not a single shared
 * "isSending" flag — so sending several comments in a row doesn't clobber
 * each other's state.
 *
 * - send(): shows the comment immediately as "pending" and posts it.
 * - On success: usePostBonusComment merges the real comment into the GET
 *   cache, and the optimistic entry is dropped — the confirmed comment is
 *   already rendering in its place, so there's no flicker.
 * - On failure: the entry flips to "failed" and stays in the queue (with
 *   its original text) so retry() can resend it without the user retyping.
 */
export const useBonusCommentQueue = (bonusId: number | string | null) => {
  const [queue, setQueue] = useState<OptimisticComment[]>([]);
  const { mutate } = usePostBonusComment(bonusId);

  const attempt = (item: OptimisticComment) => {
    setQueue((prev) =>
      prev.map((q) =>
        q.clientId === item.clientId ? { ...q, status: "pending" } : q,
      ),
    );

    const payload: PostBonusCommentPayload = {
      comment: item.comment,
      mentions: item.mentions,
      parent: item.parent,
    };

    mutate(payload, {
      onSuccess: () => {
        setQueue((prev) => prev.filter((q) => q.clientId !== item.clientId));
      },
      onError: () => {
        setQueue((prev) =>
          prev.map((q) =>
            q.clientId === item.clientId ? { ...q, status: "failed" } : q,
          ),
        );
      },
    });
  };

  const send = (comment: string, parent = 0, mentions: number[] = []) => {
    const item: OptimisticComment = {
      clientId: crypto.randomUUID(),
      comment,
      mentions,
      parent,
      status: "pending",
    };
    setQueue((prev) => [...prev, item]);
    attempt(item);
  };

  const retry = (clientId: string) => {
    const item = queue.find((q) => q.clientId === clientId);
    if (item) attempt(item);
  };

  return { queue, send, retry };
};
