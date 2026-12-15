import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export type LeaveRequestStatus = "approved" | "rejected";

export interface UpdateLeaveRequestStatusPayload {
  id: number;
  status: LeaveRequestStatus;
}

const updateLeaveRequestStatus = async ({
  id,
  status,
}: UpdateLeaveRequestStatusPayload) => {
  const res = await axiosInstance.patch(`/leaves/leave-requests/${id}/status-update`, {
    status,
  });
  return res.data;
};

// PATCH /leaves/leave-requests/{id}/status-update — approves or rejects a
// pending leave request (defaults to "pending" until acted on).
export const useUpdateLeaveRequestStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, UpdateLeaveRequestStatusPayload>({
    mutationFn: updateLeaveRequestStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
    },
  });
};
