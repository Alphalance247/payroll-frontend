import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface EmployeeOnLeaveItem {
  id: number;
  status: string;
  employee: string;
  employee_pk: number;
  employee_email: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  leave_window: string;
  start_date_iso: string;
  end_date_iso: string;
  duration: number;
  days: number;
  date_requested: string;
  date_approved: string | null;
  approved_by: string | null;
}

export interface EmployeesOnLeaveResponse {
  statusmessage: string;
  data: EmployeeOnLeaveItem[];
}

const fetchEmployeesOnLeave = async (): Promise<EmployeesOnLeaveResponse> => {
  const res = await axiosInstance.get("/leaves/leave-requests/employee-on-leave");
  return res.data;
};

/**
 * GET /leaves/leave-requests/employee-on-leave — a separate, lighter-weight
 * endpoint from /leaves/leave-requests, listing employees currently on leave.
 */
export const useEmployeesOnLeave = () =>
  useQuery<EmployeesOnLeaveResponse, AxiosError>({
    queryKey: ["employees-on-leave"],
    queryFn: fetchEmployeesOnLeave,
  });
