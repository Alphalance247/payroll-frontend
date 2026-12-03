import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import type { ChatMessage } from "@/types/assistant";

// Poll every 2s until the reply reaches a final status, for up to ~2 minutes.
const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 60;

// Only these end polling. Anything else ("processing", "pending", a missing
// status, different casing...) means the reply isn't ready yet. Checking for
// "processing" alone stopped polling after one call whenever the backend sent
// another in-progress value.
const FINAL_STATUSES = ["complete", "failed"];
export const isFinalStatus = (status: string | undefined) =>
  FINAL_STATUSES.includes((status ?? "").toLowerCase());

// Same shape as the reply message in the POST response. `blocks` stay empty
// while status is "processing"; `steps` describe what's happening meanwhile.
const fetchAssistantMessage = async (messageId: string): Promise<ChatMessage> => {
  const res = await axiosInstance.get(`/assistant/messages/${messageId}`);
  return res.data;
};

/**
 * GET /assistant/messages/{messageId} — the assistant's reply. Called as soon
 * as the reply id is known, then re-called every POLL_INTERVAL_MS until the
 * status is "complete" or "failed" (or MAX_POLLS is reached).
 */
export const useAssistantMessage = (messageId: string, enabled = true) =>
  useQuery<ChatMessage, AxiosError>({
    queryKey: ["assistant-message", messageId],
    queryFn: () => fetchAssistantMessage(messageId),
    enabled,
    refetchInterval: (query) => {
      const { data, dataUpdateCount } = query.state;
      if (!data) return false; // errors are handled by `retry`
      if (isFinalStatus(data.status)) return false;
      return dataUpdateCount < MAX_POLLS ? POLL_INTERVAL_MS : false;
    },
    retry: 3,
    retryDelay: POLL_INTERVAL_MS,
    // A finished reply doesn't change, so don't refetch it on focus/remount.
    staleTime: Infinity,
  });
