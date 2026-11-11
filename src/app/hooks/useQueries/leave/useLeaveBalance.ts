import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface BalanceHistoryEntry {
  id: number;
  previous_balance: number;
  new_balance: number;
  previous_allowance: number | null;
  new_allowance: number | null;
  reason: string;
  adjusted_by: string;
  created_at: string;
}

export interface BalanceHistoryResponse {
  message: string;
  data: BalanceHistoryEntry[];
}

const fetchEmployeeLeaveBalance = async (
  employeePk: number | string,
): Promise<BalanceHistoryResponse> => {
  const res = await axiosInstance.get(`/leaves/employees/${employeePk}/balance`);
  return res.data;
};

/**
 * GET /leaves/employees/{employee_pk}/balance — the employee's balance
 * adjustment history (each manual edit, with the before/after balance).
 */
export const useEmployeeLeaveBalance = (employeePk: number | string | null) =>
  useQuery<BalanceHistoryResponse, AxiosError>({
    queryKey: ["employee-leave-balance", employeePk],
    queryFn: () => fetchEmployeeLeaveBalance(employeePk as number | string),
    enabled: !!employeePk,
  });

export interface UpdateLeaveBalancePayload {
  employeePk: number | string;
  available_balance: string;
  current_balance: string;
}

const updateLeaveBalance = async ({
  employeePk,
  ...payload
}: UpdateLeaveBalancePayload) => {
  const res = await axiosInstance.patch(
    `/leaves/employees/${employeePk}/balance`,
    payload,
  );
  return res.data;
};

// PATCH /leaves/employees/{employee_pk}/balance — used by the "Edit current
// balance" modal on the employee leave detail screen.
export const useUpdateLeaveBalance = () => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, UpdateLeaveBalancePayload>({
    mutationFn: updateLeaveBalance,
    onSuccess: (_data, { employeePk }) => {
      queryClient.invalidateQueries({ queryKey: ["leave-request-detail"] });
      queryClient.invalidateQueries({
        queryKey: ["employee-leave-balance", employeePk],
      });
    },
  });
};
