"use client";
import { useMemo, useState } from "react";
import { ChevronsUpDown, Search } from "lucide-react";
// import TableActionMenu from "@/app/common/tableActionMenu";
import TablePagination from "@/app/common/tablePagination";
import LoadingState from "@/app/common/loadingState";
import ErrorFetch from "@/app/common/errorFetch";
import { getInitials } from "@/app/utils/getInitials";
import {
  useEmployeesOnLeave,
  type EmployeeOnLeaveItem,
} from "@/app/hooks/useQueries/leave/useEmployeesOnLeave";

interface ActiveLeaveRow {
  employeeName: string;
  // Leave type, the request/approval dates, duration and approver aren't in
  // this endpoint's response yet — dummy placeholders here until the backend
  // adds them.
  leaveType: string;
  dateRequested: string;
  dateApproved: string;
  duration: string;
  leaveWindow: string;
  approvedByName: string;
  status: string;
}

const toActiveLeaveRow = (entry: EmployeeOnLeaveItem): ActiveLeaveRow => ({
  employeeName: entry.employee,
  leaveType: "—",
  dateRequested: "—",
  dateApproved: "—",
  duration: "—",
  // Concatenating two already-formatted date strings, not reformatting
  // either of them — they're left exactly as the API returns them.
  leaveWindow: `${entry.start_date} – ${entry.end_date}`,
  approvedByName: "—",
  status: entry.status,
});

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

const ActiveLeaveTable = () => {
  const { data, isLoading, isError, error, refetch } = useEmployeesOnLeave();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const activeLeave = useMemo(
    () => (data?.data ?? []).map(toActiveLeaveRow),
    [data],
  );

  const filteredEntries = useMemo(
    () =>
      activeLeave.filter((entry) =>
        entry.employeeName.toLowerCase().includes(search.toLowerCase()),
      ),
    [activeLeave, search],
  );

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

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
              placeholder="Search employee"
              className="flex-1 text-sm font-normal text-[#2F2F33] placeholder:text-[#A0A0A8] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingState message="Loading employees on leave..." />
      ) : isError ? (
        <ErrorFetch
          message={
            error?.message ||
            "Error fetching employees on leave, please try again."
          }
          onRefetch={() => refetch()}
        />
      ) : (
        <>
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1500px]">
              <thead className="bg-[#F7F7F7]">
                <tr>
                  <th className="px-6 py-3.5 text-left whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A]">
                      Employee
                      <ChevronsUpDown size={14} strokeWidth={1.5} />
                    </span>
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Leave Type
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Date requested
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Date approved
                  </th>
                  <th className="px-6 py-3.5 text-left whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A]">
                      Duration
                      <ChevronsUpDown size={14} strokeWidth={1.5} />
                    </span>
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Leave Window
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Approved by
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A] whitespace-nowrap">
                    Status
                  </th>
                  {/* <th className="px-6 py-3.5 w-[100px]" /> */}
                </tr>
              </thead>
              <tbody>
                {paginatedEntries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="text-center py-12 text-sm text-[#71717A]"
                    >
                      {search
                        ? `No results found for "${search}"`
                        : "No employees are currently on leave"}
                    </td>
                  </tr>
                ) : (
                  paginatedEntries.map((entry, index) => {
                    const statusConfig = getStatusConfig(entry.status);
                    return (
                      <tr
                        key={`${entry.employeeName}-${index}`}
                        className="border-b border-[#E3E3E5] last:border-b-0"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                              {getInitials(entry.employeeName)}
                            </div>
                            <span className="text-sm font-medium text-[#2F2F33]">
                              {entry.employeeName}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {entry.leaveType}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {entry.dateRequested}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {entry.dateApproved}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {entry.duration}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {entry.leaveWindow}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#2F2F33] whitespace-nowrap">
                          {entry.approvedByName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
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
                        {/* <td className="px-6 py-4">
                          <div className="flex items-center justify-end">
                            <TableActionMenu
                              items={[
                                { label: "View Details", onClick: () => {} },
                              ]}
                            />
                          </div>
                        </td> */}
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

export default ActiveLeaveTable;
