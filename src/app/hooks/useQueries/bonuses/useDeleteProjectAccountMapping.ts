import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import toast from "react-hot-toast";

export const useDeleteProjectAccountMapping = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, number>({
    mutationFn: (id) =>
      axiosInstance
        .delete(`/employees/project-account-mappings/${id}`)
        .then((r) => r.data),
    onSuccess: () => {
      toast.success("Project account mapping deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["project-account-mappings"] });
      onSuccess?.();
    },
    onError: (err) => {
      const message =
        (err.response?.data as { message?: string })?.message ||
        "Failed to delete mapping. Please try again.";
      toast.error(message);
    },
  });
};
