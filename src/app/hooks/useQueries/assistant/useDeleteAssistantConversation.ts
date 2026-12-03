import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

const deleteAssistantConversation = async (conversationId: string) => {
  const res = await axiosInstance.delete(
    `/assistant/conversations/${conversationId}`,
  );
  return res.data;
};

// DELETE /assistant/conversations/{conversation_id} — deletes one conversation
// (the trash icon on a History row). Callers supply onSuccess/onError.
export const useDeleteAssistantConversation = () => {
  const { mutate, isPending, variables } = useMutation<
    unknown,
    AxiosError,
    string
  >({
    mutationFn: deleteAssistantConversation,
  });

  // `variables` is the id being deleted, so the row can show its own state.
  return { mutate, isPending, deletingId: isPending ? variables : undefined };
};
