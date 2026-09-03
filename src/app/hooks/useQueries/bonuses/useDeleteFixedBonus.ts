import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import { toast } from "react-hot-toast";

export interface DeleteFixedBonusVars {
  bonusId: number;
  stageName: "start" | "mid" | "end";
}

export const useDeleteFixedBonus = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, DeleteFixedBonusVars>({
    mutationFn: ({ bonusId, stageName }) =>
      axiosInstance
        .delete(
          `/employees/staged-client-bonuses/${bonusId}/stages/${stageName}/approve-hours`,
        )
        .then((r) => r.data),
    onSuccess: () => {
      toast.success("Fixed bonus deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["fixed-bonuses"] });
      onSuccess?.();
    },
    onError: (error) => {
      const message =
        (error.response?.data as { message?: string })?.message ??
        "Failed to delete fixed bonus. Please try again.";
      toast.error(message);
    },
  });
};
