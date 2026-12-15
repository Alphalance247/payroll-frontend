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
  type BalanceLeaveItem,
} from "@/app/hooks/useQueries/leave/useLeaveBalance";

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

interface BalanceHistoryRow {
  id: number;
  // Any field missing from the API falls back to "—".
  leaveType: string;
  leaveWindow: string;
  duration: string;
  status: string;
  approvedByName: string;
  availableBalance: string;
}

const toBalanceHistoryRow = (entry: BalanceLeaveItem): BalanceHistoryRow => ({
  id: entry.id,
  leaveType: entry.leave_type || "—",
  // Already formatted by the API — displayed exactly as returned.
  leaveWindow: entry.dates_label || "—",
  duration:
    entry.duration != null
      ? `${entry.duration} day${entry.duration === 1 ? "" : "s"}`
      : "—",
  status: entry.status?.toLowerCase() ?? "",
  approvedByName: entry.approved_by || "—",
  availableBalance: entry.available_balance?.days.toString() || "—",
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
    () => (balanceHistoryResponse?.leaves ?? []).map(toBalanceHistoryRow),
    [balanceHistoryResponse],
  );

  const { mutate: updateLeaveBalance, isPending: isSavingBalance } =
    useUpdateLeaveBalance();

  // No made-up fallbacks — until the detail loads (or if it fails, in which
  // case the error state below is shown) these render as a dash.
  const displayName = leaveRequestDetail?.employee ?? "—";
  const displayEmail = leaveRequestDetail?.employee_email ?? "—";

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
            disabled={!employeePk}
            className="h-9 px-3 flex items-center gap-2 rounded-md border border-[#E3E3E5] bg-[#F1F1F2] text-sm font-medium text-[#2F2F33] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Edit current balance
          </button>
          <button
            type="button"
            onClick={() => setIsRaiseRequestOpen(true)}
            disabled={!employeePk}
            className="h-9 px-3 py-2 rounded-md bg-[#E37915] text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add leave request
          </button>
        </div>
      </div>

      {isDetailLoading ? (
        <LoadingState
          message="Loading latest leave request..."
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
              Latest leave request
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

      {/* Balance history is keyed off employee_pk from the detail response, so
          it's only shown once that has loaded — otherwise a failed detail
          fetch would show a misleading "No balance history yet". */}
      {leaveRequestDetail && (
        <div className="bg-white rounded-lg border border-[#E3E3E5] overflow-hidden">
          {isBalanceHistoryLoading ? (
            <LoadingState
              message="Loading balance history..."
              className="py-10"
            />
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
                      Leave Window
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                      Duration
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
                        colSpan={6}
                        className="text-center py-12 text-sm text-[#71717A]"
                      >
                        No leave history yet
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
                            {row.leaveWindow}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#2F2F33]">
                            {row.duration}
                          </td>
                          <td className="px-6 py-4">
                            {row.status ? (
                              <span
                                className="px-2 py-0.5 rounded-2xl text-xs font-medium"
                                style={{
                                  backgroundColor: statusConfig.bg,
                                  color: statusConfig.text,
                                }}
                              >
                                {statusConfig.label}
                              </span>
                            ) : (
                              <span className="text-sm text-[#2F2F33]">—</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {row.approvedByName === "—" ? (
                              <span className="text-sm text-[#2F2F33]">—</span>
                            ) : (
                              <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                                  {getInitials(row.approvedByName)}
                                </div>
                                <span className="text-sm font-medium text-[#2F2F33]">
                                  {row.approvedByName}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#2F2F33]">
                            {row.availableBalance} days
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
      )}

      <EditLeaveBalanceModal
        isOpen={isEditBalanceOpen}
        onClose={() => setIsEditBalanceOpen(false)}
        initialTotalBalance={
          leaveRequestDetail?.available_balance?.days.toString() ?? ""
        }
        initialCurrentBalance={
          leaveRequestDetail?.current_balance?.days.toString() ?? ""
        }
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
