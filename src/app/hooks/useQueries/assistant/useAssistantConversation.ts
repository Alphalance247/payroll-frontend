import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { ChatMessage } from "@/types/assistant";

// NOT CONFIRMED: assumed to carry the conversation's messages in a top-level
// `messages` array (same message shape as the POST/GET message endpoints).
// Verify against the real payload and adjust.
export interface AssistantConversationResponse {
  messages?: ChatMessage[];
}

const fetchAssistantConversation = async (
  conversationId: string,
): Promise<AssistantConversationResponse> => {
  const res = await axiosInstance.get(
    `/assistant/conversations/${conversationId}`,
  );
  return res.data;
};

/**
 * GET /assistant/conversations/{id} — an existing conversation's messages,
 * loaded when it's opened from History. Only runs when `enabled`.
 */
export const useAssistantConversation = (
  conversationId: string | undefined,
  enabled: boolean,
) =>
  useQuery<AssistantConversationResponse, AxiosError>({
    queryKey: ["assistant-conversation", conversationId],
    queryFn: () => fetchAssistantConversation(conversationId as string),
    enabled: enabled && !!conversationId,
  });
