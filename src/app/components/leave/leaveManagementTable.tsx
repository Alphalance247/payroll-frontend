"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Search } from "lucide-react";
import { GoFilter } from "react-icons/go";
import TableActionMenu from "@/app/common/tableActionMenu";
import TablePagination from "@/app/common/tablePagination";

type LeaveStatus = "pending" | "approved" | "rejected";

interface LeaveRequest {
  id: number;
  employeeName: string;
  leaveType: string;
  dates: string;
  days: number;
  status: LeaveStatus;
  dateSubmitted: string;
}

// Dummy leave requests matching the redesign mockup — swap for the real
// leave-requests endpoint once it's confirmed.
const LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 1,
    employeeName: "Lanre Ademoye",
    leaveType: "Sick leave",
    dates: "Oct 14–18",
    days: 10,
    status: "pending",
    dateSubmitted: "Oct 7",
  },
  {
    id: 2,
    employeeName: "Grace Udo",
    leaveType: "Annual leave",
    dates: "Nov 2–6",
    days: 5,
    status: "approved",
    dateSubmitted: "Oct 20",
  },
  {
    id: 3,
    employeeName: "Michael Obi",
    leaveType: "Maternity leave",
    dates: "Dec 1–Jan 10",
    days: 30,
    status: "pending",
    dateSubmitted: "Nov 15",
  },
  {
    id: 4,
    employeeName: "Sarah Chen",
    leaveType: "Casual leave",
    dates: "Oct 22",
    days: 1,
    status: "rejected",
    dateSubmitted: "Oct 18",
  },
  {
    id: 5,
    employeeName: "Wale Olojo",
    leaveType: "Sick leave",
    dates: "Oct 25–26",
    days: 2,
    status: "approved",
    dateSubmitted: "Oct 23",
  },
];

const STATUS_CONFIG: Record<LeaveStatus, { label: string; bg: string; text: string }> = {
  pending: { label: "Pending HR Approval", bg: "#FFF9EC", text: "#B07A0C" },
  approved: { label: "Approved", bg: "#E9F9EF", text: "#1FB356" },
  rejected: { label: "Rejected", bg: "#FDEBEB", text: "#D42626" },
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

const LeaveManagementTable = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const filteredRequests = useMemo(
    () =>
      LEAVE_REQUESTS.filter((req) =>
        req.employeeName.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  const allSelected =
    filteredRequests.length > 0 &&
    filteredRequests.every((req) => selectedIds.includes(req.id));

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : filteredRequests.map((req) => req.id));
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leave requests"
              className="flex-1 text-sm font-normal text-[#2F2F33] placeholder:text-[#A0A0A8] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          className="h-9 px-3 flex items-center gap-2 rounded-lg border border-[#E3E3E5] text-sm font-medium text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors"
        >
          Filter
          <GoFilter size={16} />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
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
              <th className="px-6 py-3.5 text-left">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A]">
                  Employee
                  <ChevronsUpDown size={14} strokeWidth={1.5} />
                </span>
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                Leave Type
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                Dates
              </th>
              <th className="px-6 py-3.5 text-left">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A]">
                  Days
                  <ChevronsUpDown size={14} strokeWidth={1.5} />
                </span>
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                Status
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-[#71717A]">
                Date Submitted
              </th>
              <th className="px-6 py-3.5 w-[100px]" />
            </tr>
          </thead>
          <tbody>
            {filteredRequests.map((req) => {
              const isSelected = selectedIds.includes(req.id);
              const statusConfig = STATUS_CONFIG[req.status];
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
                  <td className="px-6 py-4">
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
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {req.leaveType}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {req.dates}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {req.days} days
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
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {req.dateSubmitted}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      {req.status === "pending" && (
                        <button
                          type="button"
                          className="text-sm font-medium text-[#E37915] hover:text-[#CF6E13] transition-colors"
                        >
                          Approve
                        </button>
                      )}
                      <TableActionMenu
                        items={[
                          { label: "View Details", onClick: () => {} },
                          {
                            label: "Approve",
                            disabled: req.status !== "pending",
                            onClick: () => {},
                          },
                          {
                            label: "Reject",
                            variant: "danger",
                            disabled: req.status !== "pending",
                            onClick: () => {},
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalPages={Math.max(1, Math.ceil(filteredRequests.length / pageSize))}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};

export default LeaveManagementTable;
