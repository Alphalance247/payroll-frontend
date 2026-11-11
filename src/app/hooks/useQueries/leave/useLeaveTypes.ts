import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface LeaveTypeItem {
  id: number;
  name: string;
}

export interface LeaveTypesResponse {
  results: LeaveTypeItem[];
}

const fetchLeaveTypes = async (): Promise<LeaveTypesResponse> => {
  const res = await axiosInstance.get("/leaves/leave-types");
  return res.data;
};

/**
 * GET /leaves/leave-types — used to populate the "Holiday Type" dropdown in
 * RaiseLeaveRequestModal with real ids, since the create-request payload
 * needs leave_type as an integer id, not a label.
 */
export const useLeaveTypes = () =>
  useQuery<LeaveTypesResponse, AxiosError>({
    queryKey: ["leave-types"],
    queryFn: fetchLeaveTypes,
  });
