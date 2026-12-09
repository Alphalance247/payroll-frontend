import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface LeaveRequestItem {
  id: number;
  employee: string;
  leave_type: string;
  reason: string;
  admin_note: string;
  jira_key: string | null;
  start_date: string;
  end_date: string;
  duration: number;
  remaining: number;
  status: string;
  created_at: string;
  updated_at: string;
  submitted_label: string;
  dates_label: string;
  current_balance?: { days: number; hours: number; label: string } | null;
  available_balance?: { days: number; hours: number; label: string } | null;
  team: {
    name: string;
  };
}

export interface LeaveRequestsSummary {
  approved: number;
  rejected: number;
  pending: number;
}

export interface LeaveRequestsResponse {
  leaves: LeaveRequestItem[];
  remaining: number;
  summary: LeaveRequestsSummary;
  total_entitlement: number;
  team_warning_message: string;
  team_warnings: {
    employee: string;
    start_date: string;
    end_date: string;
    leave_type: string;
    team: string;
    clashes_with: string[];
  }[];
}

const fetchLeaveRequests = async (): Promise<LeaveRequestsResponse> => {
  const res = await axiosInstance.get("/leaves/leave-requests");
  return res.data;
};

/**
 * GET /leaves/leave-requests — the full leave request list, plus the
 * org-wide summary counts and entitlement totals shown above the table.
 * Shared by the (pending) leave management table and the leave history
 * table — same endpoint, same records, just filtered/displayed differently.
 */
export const useLeaveRequests = () =>
  useQuery<LeaveRequestsResponse, AxiosError>({
    queryKey: ["leave-requests"],
    queryFn: fetchLeaveRequests,
  });

export interface LeaveRequest {
  id: number;
  employeeName: string;
  leaveType: string;
  allocatedBalance: string;
  dates: string;
  days: number;
  status: string;
  dateSubmitted: string;
  team: string;
}

export const toLeaveRequest = (item: LeaveRequestItem): LeaveRequest => ({
  id: item?.id,
  employeeName: item?.employee,
  leaveType: item?.leave_type,
  // Already formatted by the API; dash if it's missing.
  allocatedBalance: item?.available_balance?.days?.toString() || "—",
  // Concatenating two already-formatted date strings, not reformatting
  // either of them — they're left exactly as the API returns them.
  dates: item?.dates_label,
  days: item?.duration,
  status: item?.status?.toLowerCase() ?? "",
  dateSubmitted: item?.submitted_label,
  team: item?.team?.name || "N/A",
});

export interface LeaveStatusBadgeConfig {
  label: string;
  bg: string;
  text: string;
}

const LEAVE_STATUS_CONFIG: Record<string, LeaveStatusBadgeConfig> = {
  pending: { label: "Pending HR Approval", bg: "#FFF9EC", text: "#B07A0C" },
  approved: { label: "Approved", bg: "#E9F9EF", text: "#1FB356" },
  rejected: { label: "Rejected", bg: "#FDEBEB", text: "#D42626" },
};

// Falls back to a neutral badge instead of crashing if the API ever sends a
// status string we don't have a style for yet.
export const getLeaveRequestStatusConfig = (
  status: string,
): LeaveStatusBadgeConfig =>
  LEAVE_STATUS_CONFIG[status] ?? {
    label: status || "Unknown",
    bg: "#F1F1F2",
    text: "#71717A",
  };
