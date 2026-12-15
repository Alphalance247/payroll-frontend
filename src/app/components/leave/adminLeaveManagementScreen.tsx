"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import TableActionMenu from "@/app/common/tableActionMenu";
import LeaveManagementTable from "./leaveManagementTable";
import ActiveLeaveTable from "./activeLeaveTable";
import TeamClashBanner from "./teamClashBanner";
import RaiseLeaveRequestModal from "./raiseLeaveRequestModal";

// Top-level Leave Management screen for the redesign. "More Actions" →
// "Leave History" navigates to its own page at
// /admin/leave-management/history rather than toggling a local view.
//
// "Active (On Leave)" still runs on dummy data — it'll be backed by its own
// endpoint (separate from /leaves/leave-requests, used by the Pending tab).
const AdminLeaveManagementScreen = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Pending");
  const [isApplyLeaveRequestOpen, setIsApplyLeaveRequestOpen] =
    useState(false);
  const tabs = [{ name: "Pending" }, { name: "Active (On Leave)" }];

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
            {
              label: "Apply leave request",
              onClick: () => setIsApplyLeaveRequestOpen(true),
            },
          ]}
        />
      </div>

      <div className="flex gap-x-5 items-center border-b border-[#E4E7EC]">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            type="button"
            onClick={() => setActiveTab(tab.name)}
            className={`${
              activeTab === tab.name
                ? "text-[#E37915] border-b-[1.5px] border-[#E37915] bg-white"
                : "text-[#71717A] border-transparent"
            } font-semibold text-sm px-2 py-4`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {activeTab === "Pending" && (
        <>
          <TeamClashBanner />
          <LeaveManagementTable />
        </>
      )}
      {activeTab === "Active (On Leave)" && <ActiveLeaveTable />}

      <RaiseLeaveRequestModal
        isOpen={isApplyLeaveRequestOpen}
        onClose={() => setIsApplyLeaveRequestOpen(false)}
      />
    </div>
  );
};

export default AdminLeaveManagementScreen;
