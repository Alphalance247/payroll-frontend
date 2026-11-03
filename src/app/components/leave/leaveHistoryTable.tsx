"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Search } from "lucide-react";
import { GoFilter } from "react-icons/go";
import TableActionMenu from "@/app/common/tableActionMenu";
import TablePagination from "@/app/common/tablePagination";

type LeaveHistoryStatus = "approved" | "rejected";

interface LeaveHistoryEntry {
  id: number;
  employeeName: string;
  leaveType: string;
  dates: string;
  days: number;
  status: LeaveHistoryStatus;
  approvedByName: string;
}

// Dummy leave history matching the redesign mockup — swap for the real
// leave-history endpoint once it's confirmed.
const LEAVE_HISTORY: LeaveHistoryEntry[] = [
  {
    id: 1,
    employeeName: "Lanre Ademoye",
    leaveType: "Sick leave",
    dates: "Oct 14–18",
    days: 10,
    status: "approved",
    approvedByName: "Wale Olojo",
  },
  {
    id: 2,
    employeeName: "Grace Udo",
    leaveType: "Annual leave",
    dates: "Sep 2–6",
    days: 5,
    status: "approved",
    approvedByName: "Adebola Adeyemi",
  },
  {
    id: 3,
    employeeName: "Michael Obi",
    leaveType: "Casual leave",
    dates: "Aug 19",
    days: 1,
    status: "rejected",
    approvedByName: "Wale Olojo",
  },
  {
    id: 4,
    employeeName: "Sarah Chen",
    leaveType: "Annual leave",
    dates: "Jul 8–12",
    days: 5,
    status: "approved",
    approvedByName: "Adebola Adeyemi",
  },
  {
    id: 5,
    employeeName: "Wale Olojo",
    leaveType: "Sick leave",
    dates: "Jun 25–26",
    days: 2,
    status: "approved",
    approvedByName: "Lanre Ademoye",
  },
];

const STATUS_CONFIG: Record<
  LeaveHistoryStatus,
  { label: string; bg: string; text: string }
> = {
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

const LeaveHistoryTable = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const filteredHistory = useMemo(
    () =>
      LEAVE_HISTORY.filter((entry) =>
        entry.employeeName.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  const allSelected =
    filteredHistory.length > 0 &&
    filteredHistory.every((entry) => selectedIds.includes(entry.id));

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : filteredHistory.map((entry) => entry.id));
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
              placeholder="Search employee"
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
                Approved by
              </th>
              <th className="px-6 py-3.5 w-[100px]" />
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((entry) => {
              const isSelected = selectedIds.includes(entry.id);
              const statusConfig = STATUS_CONFIG[entry.status];
              return (
                <tr
                  key={entry.id}
                  className={`border-b border-[#E3E3E5] last:border-b-0 ${
                    isSelected ? "bg-[#FFF9F2]" : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 cursor-pointer"
                      checked={isSelected}
                      onChange={() => toggleSelect(entry.id)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/admin/leave-management/${entry.id}`)
                      }
                      className="flex items-center gap-3 hover:underline"
                    >
                      <div className="size-10 rounded-full bg-[#26547C] text-white flex items-center justify-center text-base font-medium flex-shrink-0">
                        {getInitials(entry.employeeName)}
                      </div>
                      <span className="text-sm font-medium text-[#2F2F33]">
                        {entry.employeeName}
                      </span>
                    </button>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {entry.leaveType}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {entry.dates}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#2F2F33]">
                    {entry.days} days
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
                        {getInitials(entry.approvedByName)}
                      </div>
                      <span className="text-sm font-medium text-[#2F2F33]">
                        {entry.approvedByName}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end">
                      <TableActionMenu
                        items={[{ label: "View Details", onClick: () => {} }]}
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
        totalPages={Math.max(1, Math.ceil(filteredHistory.length / pageSize))}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};

export default LeaveHistoryTable;
