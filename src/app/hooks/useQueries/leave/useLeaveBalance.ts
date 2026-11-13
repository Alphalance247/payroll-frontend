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

export interface BalanceHistoryPagination {
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface BalanceAmount {
  days: number;
  hours: number;
  label: string;
}

// One leave request in the employee's balance history. Up to date and valid —
// this is what the balance table renders (not `adjustments`).
export interface BalanceLeaveItem {
  id: number;
  employee: string;
  employee_pk: number;
  employee_email: string;
  leave_type: string;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  start_date_iso: string;
  end_date_iso: string;
  dates_label: string;
  submitted_label: string;
  days: number;
  duration: number;
  remaining: number;
  reason: string;
  admin_note: string;
  status: string;
  status_label: string;
  approved_by: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  date_requested: string;
  date_approved: string | null;
  balance_before: string | null;
  balance_after: string | null;
  current_balance: BalanceAmount | null;
  available_balance: BalanceAmount | null;
  balance_snapshot: boolean;
}

export interface BalanceHistoryResponse {
  message: string;
  leaves: BalanceLeaveItem[];
  adjustments?: BalanceHistoryEntry[];
  pagination?: BalanceHistoryPagination;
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
