import { useMutation } from "@tanstack/react-query";
import type { ChatMessage } from "@/types/assistant";
import { getMockAssistantReply } from "@/app/components/assistant/data/mockAssistantApi";

// Mocked for now: swap `getMockAssistantReply` for an axiosInstance POST once
// the backend endpoint exists. Callers supply onSuccess/onError.
export const useSendAssistantMessage = () => {
  const { mutate, isPending } = useMutation<ChatMessage, Error, string>({
    mutationFn: getMockAssistantReply,
  });

  return { mutate, isPending };
};
