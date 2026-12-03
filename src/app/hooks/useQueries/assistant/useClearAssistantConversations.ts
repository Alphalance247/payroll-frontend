import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

const clearAssistantConversations = async () => {
  const res = await axiosInstance.delete("/assistant/conversations");
  return res.data;
};

// DELETE /assistant/conversations — deletes all of the user's conversations
// (History "Clear all"). Callers supply onSuccess/onError.
export const useClearAssistantConversations = () => {
  const { mutate, isPending } = useMutation<unknown, AxiosError, void>({
    mutationFn: clearAssistantConversations,
  });

  return { mutate, isPending };
};
