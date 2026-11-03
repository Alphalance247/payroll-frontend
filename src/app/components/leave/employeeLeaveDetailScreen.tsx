"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import EditLeaveBalanceModal from "./editLeaveBalanceModal";
import RaiseLeaveRequestModal from "./raiseLeaveRequestModal";

type LeaveStatus = "approved" | "pending" | "rejected";

interface LeaveHistoryRow {
  leaveType: string;
  dates: string;
  days: number;
  currentBalance: string;
  status: LeaveStatus;
  approvedByName: string;
  availableBalance: string;
}

interface EmployeeLeaveProfile {
  id: number;
  name: string;
  currentRequest: {
    label: string;
    status: LeaveStatus;
    dateRange: [string, string];
    approvedByName: string;
  } | null;
  history: LeaveHistoryRow[];
}

const STATUS_CONFIG: Record<
  LeaveStatus,
  { label: string; bg: string; text: string }
> = {
  approved: { label: "Approved", bg: "#E9F9EF", text: "#1FB356" },
  pending: { label: "Pending HR Approval", bg: "#FFF9EC", text: "#B07A0C" },
  rejected: { label: "Rejected", bg: "#FDEBEB", text: "#D42626" },
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

const getEmailFromName = (name: string) =>
  `${name.replace(/\s+/g, "").toLowerCase()}@gmail.com`;

// Dummy per-employee leave profiles, keyed by the same ids used in
// leaveManagementTable.tsx / leaveHistoryTable.tsx — swap for the real
// employee-leave-detail endpoint once it's confirmed.
const EMPLOYEE_PROFILES: Record<number, EmployeeLeaveProfile> = {
  1: {
    id: 1,
    name: "Lanre Ademoye",
    currentRequest: {
      label: "Sick leave (10.5h)",
      status: "pending",
      dateRange: ["Mon 14 Oct", "Fri 18 Oct"],
      approvedByName: "Wale Olojo",
    },
    history: buildHistory("Wale Olojo"),
  },
  2: {
    id: 2,
    name: "Grace Udo",
    currentRequest: {
      label: "Annual leave (Vacation) (10.5h)",
      status: "approved",
      dateRange: ["Mon 2 Sep", "Fri 6 Sep"],
      approvedByName: "Adebola Adeyemi",
    },
    history: buildHistory("Adebola Adeyemi"),
  },
  3: {
    id: 3,
    name: "Michael Obi",
    currentRequest: {
      label: "Casual leave (8h)",
      status: "rejected",
      dateRange: ["Wed 19 Aug", "Wed 19 Aug"],
      approvedByName: "Wale Olojo",
    },
    history: buildHistory("Wale Olojo"),
  },
  4: {
    id: 4,
    name: "Sarah Chen",
    currentRequest: {
      label: "Annual leave (Vacation) (10.5h)",
      status: "approved",
      dateRange: ["Mon 8 Jul", "Fri 12 Jul"],
      approvedByName: "Adebola Adeyemi",
    },
    history: buildHistory("Adebola Adeyemi"),
  },
  5: {
    id: 5,
    name: "Wale Olojo",
    currentRequest: {
      label: "Sick leave (10.5h)",
      status: "approved",
      dateRange: ["Thu 25 Jun", "Fri 26 Jun"],
      approvedByName: "Lanre Ademoye",
    },
    history: buildHistory("Lanre Ademoye"),
  },
};

function buildHistory(approvedByName: string): LeaveHistoryRow[] {
  return [
    {
      leaveType: "Sick leave",
      dates: "Oct 14–18",
      days: 10,
      currentBalance: "96h 0m (19.6d)",
      status: "approved",
      approvedByName,
      availableBalance: "96h 0m (19.6d)",
    },
    {
      leaveType: "Annual leave",
      dates: "Sep 2–6",
      days: 5,
      currentBalance: "120h 0m (24.4d)",
      status: "approved",
      approvedByName,
      availableBalance: "96h 0m (19.6d)",
    },
    {
      leaveType: "Casual leave",
      dates: "Aug 19",
      days: 1,
      currentBalance: "128h 0m (26d)",
      status: "rejected",
      approvedByName,
      availableBalance: "128h 0m (26d)",
    },
  ];
}

interface EmployeeLeaveDetailScreenProps {
  employeeId: string;
}

const EmployeeLeaveDetailScreen = ({
  employeeId,
}: EmployeeLeaveDetailScreenProps) => {
  const router = useRouter();
  const [isEditBalanceOpen, setIsEditBalanceOpen] = useState(false);
  const [isRaiseRequestOpen, setIsRaiseRequestOpen] = useState(false);
  const profile = EMPLOYEE_PROFILES[Number(employeeId)];

  if (!profile) {
    return (
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => router.push("/admin/leave-management")}
          className="flex items-center gap-1 text-sm font-semibold text-[#E37915] hover:text-[#CF6E13] transition-colors w-fit"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          Back
        </button>
        <p className="text-sm text-[#71717A]">Employee not found.</p>
      </div>
    );
  }

  const { currentRequest } = profile;
  const currentStatus = currentRequest ? STATUS_CONFIG[currentRequest.status] : null;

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
          {profile.name}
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

      {currentRequest && currentStatus && (
        <div className="p-6 bg-[#F7F7F7] rounded-lg border border-[#E3E3E5] flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-[#71717A]">
              Current leave request
            </span>
            <div className="flex items-center gap-2">
              <span className="text-base font-medium text-[#2F2F33]">
                {currentRequest.label}
              </span>
              <span
                className="px-2 py-0.5 rounded-2xl text-xs font-medium"
                style={{
                  backgroundColor: currentStatus.bg,
                  color: currentStatus.text,
                }}
              >
                {currentStatus.label}
              </span>
            </div>
            <div className="flex items-center gap-1 text-base font-normal text-[#71717A]">
              <span>{currentRequest.dateRange[0]}</span>
              <ArrowRight size={14} strokeWidth={1.5} />
              <span>{currentRequest.dateRange[1]}</span>
            </div>
          </div>
          <p className="text-sm font-normal text-[#71717A]">
            {currentRequest.status === "pending"
              ? `This leave request is awaiting approval from ${currentRequest.approvedByName}`
              : `This leave request was ${currentRequest.status} by ${currentRequest.approvedByName}`}
          </p>
        </div>
      )}

      <div className="bg-white rounded-lg border border-[#E3E3E5] overflow-hidden">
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
              {profile.history.map((row, index) => {
                const statusConfig = STATUS_CONFIG[row.status];
                return (
                  <tr
                    key={index}
                    className="border-b border-[#E3E3E5] last:border-b-0"
                  >
                    <td className="px-6 py-4 text-sm text-[#2F2F33]">
                      {row.leaveType}
                    </td>
                    <td className="px-6 py-4 text-sm text-[#2F2F33]">
                      {row.dates}
                    </td>
                    <td className="px-6 py-4 text-sm text-[#2F2F33]">
                      {row.days} days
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
              })}
            </tbody>
          </table>
        </div>
      </div>

      <EditLeaveBalanceModal
        isOpen={isEditBalanceOpen}
        onClose={() => setIsEditBalanceOpen(false)}
        onSave={() => {
          // Wire up to the real leave-balance endpoint once it's confirmed.
        }}
      />

      <RaiseLeaveRequestModal
        isOpen={isRaiseRequestOpen}
        onClose={() => setIsRaiseRequestOpen(false)}
        employeeName={profile.name}
        employeeEmail={getEmailFromName(profile.name)}
      />
    </div>
  );
};

export default EmployeeLeaveDetailScreen;
