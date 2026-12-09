"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Search } from "lucide-react";
import toast from "react-hot-toast";
import TableActionMenu from "@/app/common/tableActionMenu";
import TablePagination from "@/app/common/tablePagination";
import LoadingState from "@/app/common/loadingState";
import ErrorFetch from "@/app/common/errorFetch";
import { getInitials } from "@/app/utils/getInitials";
import {
  useLeaveRequests,
  toLeaveRequest,
  getLeaveRequestStatusConfig,
} from "@/app/hooks/useQueries/leave/useLeaveRequests";
import {
  useUpdateLeaveRequestStatus,
  type LeaveRequestStatus,
} from "@/app/hooks/useQueries/leave/useUpdateLeaveRequestStatus";

const LeaveManagementTable = () => {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useLeaveRequests();

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { mutate: updateStatus, isPending: isUpdatingStatus } =
    useUpdateLeaveRequestStatus();

  const handleUpdateStatus = (
    id: number,
    status: LeaveRequestStatus,
    employeeName: string,
  ) => {
    updateStatus(
      { id, status },
      {
        onSuccess: () => {
          toast.success(
            `${employeeName}'s leave request ${status === "approved" ? "approved" : "rejected"}.`,
          );
        },
        onError: (err) => {
          toast.error(
            (err.response?.data as { message?: string })?.message ||
              `Failed to ${status === "approved" ? "approve" : "reject"} leave request.`,
          );
        },
      },
    );
  };

  // This tab only lists requests awaiting approval — approved/rejected ones
  // are dropped here (they show up in the leave history instead).
  const leaveRequests = useMemo(
    () =>
      (data?.leaves ?? [])
        .map(toLeaveRequest)
        .filter((req) => req.status === "pending"),
    [data],
  );

  const filteredRequests = useMemo(
    () =>
      leaveRequests.filter((req) =>
        req.employeeName.toLowerCase().includes(search.toLowerCase()),
      ),
    [leaveRequests, search],
  );

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const allSelected =
    paginatedRequests.length > 0 &&
    paginatedRequests.every((req) => selectedIds.includes(req.id));

  const toggleSelectAll = () => {
    setSelectedIds(
      allSelected
        ? selectedIds.filter(
            (id) => !paginatedRequests.some((req) => req.id === id),
          )
        : [
            ...selectedIds,
            ...paginatedRequests
              .filter((req) => !selectedIds.includes(req.id))
              .map((req) => req.id),
          ],
    );
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div className="bg-white rounded-lg border border-[#E3E3E5]">
      {/* Toolbar */}
      <div className="px-6 py-5 flex items-center gap-4">
        <div className="flex-1 max-w-72">
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-white rounded-lg border border-[#E3E3E5] shadow-sm">
            <Search size={16} strokeWidth={1.5} className="text-[#71717A]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search leave requests"
              className="flex-1 text-sm font-normal text-[#2F2F33] placeholder:text-[#A0A0A8] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingState message="Loading leave requests..." />
      ) : isError ? (
        <ErrorFetch
          message={
            error?.message || "Error fetching leave requests, please try again."
          }
          onRefetch={() => refetch()}
        />
      ) : (
        <>
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1400px]">
              <thead className="bg-[#F7F7F7]">
                <tr>
                  <th className="px-6 py-3.5 w-[40px]">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 cursor-pointer"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-6 py-3.5 text-left whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A]">
                      Employee
                      <ChevronsUpDown size={14} strokeWidth={1.5} />
                    </span>
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Team
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Leave Type
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Available Balance
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Period
                  </th>
                  <th className="px-6 py-3.5 text-left whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A]">
                      Days
                      <ChevronsUpDown size={14} strokeWidth={1.5} />
                    </span>
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Date Submitted
                  </th>
                  <th className="px-6 py-3.5 w-[100px]" />
                </tr>
              </thead>
              <tbody>
                {paginatedRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="text-center py-12 text-sm text-[#71717A]"
                    >
                      {search
                        ? `No results found for "${search}"`
                        : "No pending leave requests"}
                    </td>
                  </tr>
                ) : (
                  paginatedRequests.map((req) => {
                    const isSelected = selectedIds.includes(req.id);
                    const statusConfig = getLeaveRequestStatusConfig(
                      req.status,
                    );
                    return (
                      <tr
                        key={req.id}
                        className={`border-b border-[#E3E3E5] last:border-b-0 ${
                          isSelected ? "bg-[#FFF9F2]" : ""
                        }`}
                      >
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 cursor-pointer"
                            checked={isSelected}
                            onChange={() => toggleSelect(req.id)}
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/admin/leave-management/${req.id}`)
                            }
                            className="flex items-center gap-3 hover:underline"
                          >
                            <div className="size-10 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                              {getInitials(req.employeeName)}
                            </div>
                            <span className="text-sm font-medium text-[#2F2F33]">
                              {req.employeeName}
                            </span>
                          </button>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {req?.team}
                        </td>

                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {req.leaveType}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {req.allocatedBalance} days
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {req.dates}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {req.days} days
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className="px-2 py-0.5 rounded-2xl text-xs font-medium whitespace-nowrap"
                            style={{
                              backgroundColor: statusConfig.bg,
                              color: statusConfig.text,
                            }}
                          >
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {req.dateSubmitted}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-3">
                            {req.status === "pending" && (
                              <button
                                type="button"
                                disabled={isUpdatingStatus}
                                onClick={() =>
                                  handleUpdateStatus(
                                    req.id,
                                    "approved",
                                    req.employeeName,
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-md border border-[#E3E3E5] text-xs font-medium text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                Approve
                              </button>
                            )}
                            <TableActionMenu
                              items={[
                                { label: "View Details", onClick: () => {} },
                                {
                                  label: "Approve",
                                  disabled:
                                    req.status !== "pending" ||
                                    isUpdatingStatus,
                                  onClick: () =>
                                    handleUpdateStatus(
                                      req.id,
                                      "approved",
                                      req.employeeName,
                                    ),
                                },
                                {
                                  label: "Reject",
                                  variant: "danger",
                                  disabled:
                                    req.status !== "pending" ||
                                    isUpdatingStatus,
                                  onClick: () =>
                                    handleUpdateStatus(
                                      req.id,
                                      "rejected",
                                      req.employeeName,
                                    ),
                                },
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        </>
      )}
    </div>
  );
};

export default LeaveManagementTable;
