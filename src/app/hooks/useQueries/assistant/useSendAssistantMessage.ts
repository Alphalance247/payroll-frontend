import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { ChatMessage } from "@/types/assistant";

export interface SendAssistantMessagePayload {
  content: string;
  /** Attached files, sent as multipart/form-data under the `files` field. */
  files?: File[];
  /** Backend conversation_id. Set for follow-ups; omit to start a new conversation. */
  conversationId?: string;
}

// Confirmed shape: the user's message plus the assistant reply message
// (with `steps`, empty `blocks`). Its content is then fetched with
// GET /assistant/messages/{reply_id}, polled while status is "processing".
export interface SendAssistantMessageResponse {
  conversation_id: string;
  reply_id: string;
  messages: ChatMessage[];
}

// New conversation: POST /assistant/conversations
// Follow-up:        POST /assistant/conversations/conversation/{conversation_id}
const sendAssistantMessage = async ({
  content,
  conversationId,
  files,
}: SendAssistantMessagePayload): Promise<SendAssistantMessageResponse> => {
  const url = conversationId
    ? `/assistant/conversations/${conversationId}`
    : "/assistant/conversations";
  // Text-only messages keep sending JSON { content } as before.
  if (!files?.length) {
    const res = await axiosInstance.post(url, { content });
    return res.data;
  }

  // With attachments: multipart/form-data, `content` plus one `files` entry
  // per file (the backend reads `files` as a list).
  const formData = new FormData();
  formData.append("content", content);
  files.forEach((file) => formData.append("files", file));
  const res = await axiosInstance.post(url, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// Callers supply onSuccess/onError.
export const useSendAssistantMessage = () => {
  const { mutate, isPending } = useMutation<
    SendAssistantMessageResponse,
    AxiosError,
    SendAssistantMessagePayload
  >({
    mutationFn: sendAssistantMessage,
  });

  return { mutate, isPending };
};
