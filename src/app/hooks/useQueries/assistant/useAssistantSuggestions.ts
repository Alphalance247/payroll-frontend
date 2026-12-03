import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface AssistantSuggestion {
  icon: string;
  text: string;
}

export interface AssistantSuggestionsResponse {
  suggestions: AssistantSuggestion[];
}

const fetchAssistantSuggestions =
  async (): Promise<AssistantSuggestionsResponse> => {
    const res = await axiosInstance.get("/assistant/suggestions");
    return res.data;
  };

/**
 * GET /assistant/suggestions — the suggested prompts shown on the assistant's
 * home view (rendered by AssistantSuggestions).
 */
export const useAssistantSuggestions = () =>
  useQuery<AssistantSuggestionsResponse, AxiosError>({
    queryKey: ["assistant-suggestions"],
    queryFn: fetchAssistantSuggestions,
  });
