import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import { toast } from "react-hot-toast";

export interface CreateFixedBonusStage {
  stage: "start" | "mid" | "end";
  percent: number;
  period_start: string;
  period_end: string;
  approved_hours: number;
}

export interface CreateFixedBonusPayload {
  employee: string;
  project_id: string;
  project_key: string;
  project_name: string;
  account_id: string;
  account_key: string;
  account_name: string;
  reason: string;
  pay_deno: number;
  start_percent: number;
  mid_percent: number;
  end_percent: number;
  stages: CreateFixedBonusStage[];
}

export const useCreateFixedBonus = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, CreateFixedBonusPayload>({
    mutationFn: (payload) =>
      axiosInstance
        .post("/employees/staged-client-bonuses", payload)
        .then((r) => r.data),
    onSuccess: () => {
      toast.success("Fixed bonus created successfully");
      queryClient.invalidateQueries({ queryKey: ["fixed-bonuses"] });
      onSuccess?.();
    },
    onError: (error) => {
      const message =
        (error.response?.data as { message?: string })?.message ??
        "Failed to create fixed bonus. Please try again.";
      toast.error(message);
    },
  });
};
