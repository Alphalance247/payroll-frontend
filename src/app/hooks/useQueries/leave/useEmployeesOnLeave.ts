import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface EmployeeOnLeaveItem {
  start_date: string;
  end_date: string;
  status: string;
  employee: string;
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
