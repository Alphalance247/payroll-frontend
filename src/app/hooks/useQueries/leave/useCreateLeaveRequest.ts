import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface CreateLeaveRequestPayload {
  employeePk: number;
  leave_type: number;
  start_date: string;
  end_date: string;
  contact_number: string;
  is_emergency: boolean;
  is_paid: boolean;
}

const createLeaveRequest = async ({
  employeePk,
  ...rest
}: CreateLeaveRequestPayload) => {
  const res = await axiosInstance.post(`/leaves/leave-requests/${employeePk}`, {
    employee: employeePk,
    status: "pending",
    ...rest,
  });
  return res.data;
};

// POST /leaves/leave-requests/{employee_pk} — raises a new leave request for
// that employee from the admin leave detail screen.
export const useCreateLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, CreateLeaveRequestPayload>({
    mutationFn: createLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
    },
  });
};
