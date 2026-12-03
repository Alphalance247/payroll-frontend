import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { MessageFeedback } from "@/types/assistant";

export interface MessageFeedbackPayload {
  messageId: string;
  /** null clears a previously given reaction. */
  feedback: MessageFeedback;
}

const sendMessageFeedback = async ({
  messageId,
  feedback,
}: MessageFeedbackPayload) => {
  const res = await axiosInstance.patch(
    `/assistant/messages/${messageId}/feedback`,
    { feedback },
  );
  return res.data;
};

// PATCH /assistant/messages/{message_id}/feedback with { feedback: "up" |
// "down" | null }. Callers supply onSuccess/onError (and do the optimistic UI).
export const useMessageFeedback = () => {
  const { mutate, isPending } = useMutation<
    unknown,
    AxiosError,
    MessageFeedbackPayload
  >({
    mutationFn: sendMessageFeedback,
  });

  return { mutate, isPending };
};
