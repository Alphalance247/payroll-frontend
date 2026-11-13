import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface RaiseLeaveRequestPayload {
  employee: number;
  leave_type: number;
  start_date: string;
  end_date: string;
  contact_number: string;
  is_emergency: boolean;
  is_paid: boolean;
}

const raiseLeaveRequest = async (payload: RaiseLeaveRequestPayload) => {
  const res = await axiosInstance.post("/leaves/leave-requests", {
    status: "pending",
    ...payload,
  });
  return res.data;
};

// POST /leaves/leave-requests — raises a leave request from the main leave
// screen's "Apply leave request" action, where the employee is picked rather
// than already known (unlike useCreateLeaveRequest, used from an employee's
// own leave detail screen, which posts to /leaves/leave-requests/{employee_pk}).
export const useRaiseLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, RaiseLeaveRequestPayload>({
    mutationFn: raiseLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
    },
  });
};
