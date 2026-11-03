import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import { toast } from "react-hot-toast";
import type { CreateFixedBonusPayload } from "./useCreateFixedBonus";

export interface EditFixedBonusVars {
  bonusId: number;
  payload: Partial<CreateFixedBonusPayload>;
}

export const useEditFixedBonus = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, EditFixedBonusVars>({
    mutationFn: ({ bonusId, payload }) =>
      axiosInstance
        .patch(`/employees/staged-client-bonuses/${bonusId}`, payload)
        .then((r) => r.data),
    onSuccess: () => {
      toast.success("Fixed bonus updated successfully");
      queryClient.invalidateQueries({ queryKey: ["fixed-bonuses"] });
      onSuccess?.();
    },
    onError: (error) => {
      const message =
        (error.response?.data as { message?: string })?.message ??
        "Failed to update fixed bonus. Please try again.";
      toast.error(message);
    },
  });
};
