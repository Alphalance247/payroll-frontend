import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface LeaveBalance {
  days: number;
  hours: number;
  label: string;
}

export interface LeaveRequestDetail {
  id: number;
  employee: string;
  employee_email: string;
  employee_id: string;
  employee_pk: number;
  leave_type: string;
  leave_type_id: number;
  reason: string;
  admin_note: string;
  jira_key: string | null;
  start_date: string;
  start_date_iso: string;
  end_date: string;
  end_date_iso: string;
  dates_label: string;
  duration: number;
  days: number;
  remaining: number;
  status: string;
  status_label: string;
  submitted_label: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  approved_by: string | null;
  reviewed_at: string | null;
  available_balance: LeaveBalance | null;
  current_balance: LeaveBalance | null;
  balance_before: string | null;
  balance_after: string | null;
  contact_number: string;
  is_emergency: boolean;
  is_paid: boolean;
}

const fetchLeaveRequestDetail = async (
  id: number | string,
): Promise<LeaveRequestDetail> => {
  const res = await axiosInstance.get(`/leaves/leave-requests/${id}`);
  return res.data;
};

/**
 * GET /leaves/leave-requests/{id} — full detail for a single leave request,
 * used to populate the "Current leave request" panel in the employee leave
 * detail screen. The history table below it still uses dummy data until the
 * backend has an endpoint for it.
 */
export const useLeaveRequestDetail = (id: number | string | null) =>
  useQuery<LeaveRequestDetail, AxiosError>({
    queryKey: ["leave-request-detail", id],
    queryFn: () => fetchLeaveRequestDetail(id as number | string),
    enabled: !!id,
  });
