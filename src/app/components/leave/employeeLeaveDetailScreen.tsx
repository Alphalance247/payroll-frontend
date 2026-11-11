"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import toast from "react-hot-toast";
import EditLeaveBalanceModal from "./editLeaveBalanceModal";
import RaiseLeaveRequestModal from "./raiseLeaveRequestModal";
import LoadingState from "@/app/common/loadingState";
import ErrorFetch from "@/app/common/errorFetch";
import { getInitials } from "@/app/utils/getInitials";
import { useLeaveRequestDetail } from "@/app/hooks/useQueries/leave/useLeaveRequestDetail";
import {
  useEmployeeLeaveBalance,
  useUpdateLeaveBalance,
  type BalanceHistoryEntry,
} from "@/app/hooks/useQueries/leave/useLeaveBalance";

interface EmployeeLeaveProfile {
  id: number;
  name: string;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  approved: { label: "Approved", bg: "#E9F9EF", text: "#1FB356" },
  pending: { label: "Pending HR Approval", bg: "#FFF9EC", text: "#B07A0C" },
  rejected: { label: "Rejected", bg: "#FDEBEB", text: "#D42626" },
};

// Falls back to a neutral badge instead of crashing if the API ever sends a
// status string we don't have a style for yet.
const getStatusConfig = (status: string) =>
  STATUS_CONFIG[status] ?? {
    label: status || "Unknown",
    bg: "#F1F1F2",
    text: "#71717A",
  };

const getEmailFromName = (name: string) =>
  `${name.replace(/\s+/g, "").toLowerCase()}@gmail.com`;

const EMPLOYEE_PROFILES: Record<number, EmployeeLeaveProfile> = {
  1: { id: 1, name: "Lanre Ademoye" },
  2: { id: 2, name: "Grace Udo" },
  3: { id: 3, name: "Michael Obi" },
  4: { id: 4, name: "Sarah Chen" },
  5: { id: 5, name: "Wale Olojo" },
};

interface BalanceHistoryRow {
  id: number;
  // Leave type, days and status aren't in this endpoint's response yet —
  // dummy placeholders here until the backend adds them.
  leaveType: string;
  dates: string;
  days: string;
  currentBalance: string;
  status: string;
  approvedByName: string;
  availableBalance: string;
}

const toBalanceHistoryRow = (entry: BalanceHistoryEntry): BalanceHistoryRow => ({
  id: entry.id,
  leaveType: "Balance adjustment",
  dates: entry.created_at,
  days: "—",
  currentBalance: `${entry.new_balance} days`,
  status: "approved",
  approvedByName: entry.adjusted_by,
  availableBalance: `${entry.previous_balance} days`,
});

interface EmployeeLeaveDetailScreenProps {
  employeeId: string;
}

const EmployeeLeaveDetailScreen = ({
  employeeId,
}: EmployeeLeaveDetailScreenProps) => {
  const router = useRouter();
  const {
    data: leaveRequestDetail,
    isLoading: isDetailLoading,
    isError: isDetailError,
    error: detailError,
    refetch: refetchDetail,
  } = useLeaveRequestDetail(employeeId);

  const [isEditBalanceOpen, setIsEditBalanceOpen] = useState(false);
  const [isRaiseRequestOpen, setIsRaiseRequestOpen] = useState(false);

  const employeePk = leaveRequestDetail?.employee_pk ?? null;

  const {
    data: balanceHistoryResponse,
    isLoading: isBalanceHistoryLoading,
    isError: isBalanceHistoryError,
    error: balanceHistoryError,
    refetch: refetchBalanceHistory,
  } = useEmployeeLeaveBalance(employeePk);

  const balanceHistory = useMemo(
    () => (balanceHistoryResponse?.data ?? []).map(toBalanceHistoryRow),
    [balanceHistoryResponse],
  );

  const { mutate: updateLeaveBalance, isPending: isSavingBalance } =
    useUpdateLeaveBalance();

  const dummyProfile = EMPLOYEE_PROFILES[Number(employeeId)];
  const displayName =
    leaveRequestDetail?.employee ?? dummyProfile?.name ?? "Employee";
  const displayEmail =
    leaveRequestDetail?.employee_email ?? getEmailFromName(displayName);

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => router.push("/admin/leave-management")}
        className="flex items-center gap-1 text-sm font-semibold text-[#E37915] hover:text-[#CF6E13] transition-colors w-fit"
      >
        <ChevronLeft size={16} strokeWidth={2} />
        Back
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold leading-8 text-[#2F2F33]">
          {displayName}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditBalanceOpen(true)}
            className="h-9 px-3 flex items-center gap-2 rounded-md border border-[#E3E3E5] bg-[#F1F1F2] text-sm font-medium text-[#2F2F33]"
          >
            Edit current balance
          </button>
          <button
            type="button"
            onClick={() => setIsRaiseRequestOpen(true)}
            className="h-9 px-3 py-2 rounded-md bg-[#E37915] text-sm font-semibold text-white"
          >
            Add leave request
          </button>
        </div>
      </div>

      {isDetailLoading ? (
        <LoadingState
          message="Loading current leave request..."
          className="py-10"
        />
      ) : isDetailError ? (
        <ErrorFetch
          message={
            detailError?.message ||
            "Error fetching current leave request, please try again."
          }
          onRefetch={() => refetchDetail()}
          smallWindow
        />
      ) : leaveRequestDetail ? (
        <div className="p-6 bg-[#F7F7F7] rounded-lg border border-[#E3E3E5] flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-[#71717A]">
              Current leave request
            </span>
            <div className="flex items-center gap-2">
              <span className="text-base font-medium text-[#2F2F33]">
                {leaveRequestDetail.leave_type} ({leaveRequestDetail.duration}{" "}
                day{leaveRequestDetail.duration === 1 ? "" : "s"})
              </span>
              <span
                className="px-2 py-0.5 rounded-2xl text-xs font-medium"
                style={{
                  backgroundColor: getStatusConfig(leaveRequestDetail.status)
                    .bg,
                  color: getStatusConfig(leaveRequestDetail.status).text,
                }}
              >
                {leaveRequestDetail.status_label ||
                  getStatusConfig(leaveRequestDetail.status).label}
              </span>
            </div>
            <div className="flex items-center gap-1 text-base font-normal text-[#71717A]">
              <span>{leaveRequestDetail.start_date}</span>
              <ArrowRight size={14} strokeWidth={1.5} />
              <span>{leaveRequestDetail.end_date}</span>
            </div>
          </div>
          <p className="text-sm font-normal text-[#71717A]">
            {leaveRequestDetail.status === "pending"
              ? `This leave request is awaiting approval${
                  leaveRequestDetail.approved_by
                    ? ` from ${leaveRequestDetail.approved_by}`
                    : ""
                }`
              : `This leave request was ${leaveRequestDetail.status}${
                  leaveRequestDetail.approved_by
                    ? ` by ${leaveRequestDetail.approved_by}`
                    : ""
                }`}
          </p>
        </div>
      ) : null}

      <div className="bg-white rounded-lg border border-[#E3E3E5] overflow-hidden">
        {isBalanceHistoryLoading ? (
          <LoadingState message="Loading balance history..." className="py-10" />
        ) : isBalanceHistoryError ? (
          <ErrorFetch
            message={
              balanceHistoryError?.message ||
              "Error fetching balance history, please try again."
            }
            onRefetch={() => refetchBalanceHistory()}
            smallWindow
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F7F7F7]">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Leave Type
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Dates
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Days
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Current balance
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Approved by
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                    Available balance
                  </th>
                </tr>
              </thead>
              <tbody>
                {balanceHistory.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-12 text-sm text-[#71717A]"
                    >
                      No balance history yet
                    </td>
                  </tr>
                ) : (
                  balanceHistory.map((row) => {
                    const statusConfig = getStatusConfig(row.status);
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-[#E3E3E5] last:border-b-0"
                      >
                        <td className="px-6 py-4 text-sm text-[#2F2F33]">
                          {row.leaveType}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33]">
                          {row.dates}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33]">
                          {row.days}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33]">
                          {row.currentBalance}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className="px-2 py-0.5 rounded-2xl text-xs font-medium"
                            style={{
                              backgroundColor: statusConfig.bg,
                              color: statusConfig.text,
                            }}
                          >
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                              {getInitials(row.approvedByName)}
                            </div>
                            <span className="text-sm font-medium text-[#2F2F33]">
                              {row.approvedByName}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33]">
                          {row.availableBalance}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EditLeaveBalanceModal
        isOpen={isEditBalanceOpen}
        onClose={() => setIsEditBalanceOpen(false)}
        initialTotalBalance={leaveRequestDetail?.available_balance?.label ?? ""}
        initialCurrentBalance={leaveRequestDetail?.current_balance?.label ?? ""}
        isSaving={isSavingBalance}
        onSave={(totalBalance, currentBalance) => {
          if (!employeePk) return;
          updateLeaveBalance(
            {
              employeePk,
              available_balance: totalBalance,
              current_balance: currentBalance,
            },
            {
              onSuccess: () => {
                toast.success("Leave balance updated.");
                setIsEditBalanceOpen(false);
              },
              onError: (err) => {
                toast.error(
                  (err.response?.data as { message?: string })?.message ||
                    "Failed to update leave balance.",
                );
              },
            },
          );
        }}
      />

      <RaiseLeaveRequestModal
        isOpen={isRaiseRequestOpen}
        onClose={() => setIsRaiseRequestOpen(false)}
        employeeName={displayName}
        employeeEmail={displayEmail}
        employeePk={employeePk}
      />
    </div>
  );
};

export default EmployeeLeaveDetailScreen;
