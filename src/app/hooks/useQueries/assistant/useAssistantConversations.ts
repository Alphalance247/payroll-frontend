import { useInfiniteQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";

export interface AssistantConversationSummary {
  id: string;
  title: string;
  created: string;
  updated: string;
}

export interface AssistantConversationsPagination {
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface AssistantConversationsResponse {
  data: AssistantConversationSummary[];
  pagination: AssistantConversationsPagination;
}

const PAGE_SIZE = 10;

const fetchAssistantConversations = async (
  page: number,
): Promise<AssistantConversationsResponse> => {
  const res = await axiosInstance.get("/assistant/conversations", {
    params: { page, page_size: PAGE_SIZE },
  });
  return res.data;
};

/**
 * GET /assistant/conversations?page=N&page_size=10 — the History panel.
 * Pages are loaded one at a time as the user scrolls (`fetchNextPage`).
 */
export const useAssistantConversations = () =>
  useInfiniteQuery({
    queryKey: ["assistant-conversations"],
    queryFn: ({ pageParam }) => fetchAssistantConversations(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.has_next ? lastPage.pagination.page + 1 : undefined,
  });
