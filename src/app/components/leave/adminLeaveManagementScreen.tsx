"use client";
import { useRouter } from "next/navigation";
import TableActionMenu from "@/app/common/tableActionMenu";
import LeaveManagementTable from "./leaveManagementTable";

// Top-level Leave Management screen for the redesign. "More Actions" →
// "Leave History" navigates to its own page at
// /admin/leave-management/history rather than toggling a local view.
const AdminLeaveManagementScreen = () => {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold leading-8 text-[#2F2F33]">
            Leave
          </h1>
          <p className="text-base font-normal leading-6 text-[#71717A]">
            Review, approve, and track employee leave requests.
          </p>
        </div>

        <TableActionMenu
          trigger="More Actions"
          items={[
            {
              label: "Leave History",
              onClick: () => router.push("/admin/leave-management/history"),
            },
          ]}
        />
      </div>

      <LeaveManagementTable />
    </div>
  );
};

export default AdminLeaveManagementScreen;
