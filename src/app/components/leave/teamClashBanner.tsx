"use client";
import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import SideDrawer from "@/app/common/sideDrawer/sideDrawer";
import { useLeaveRequests } from "@/app/hooks/useQueries/leave/useLeaveRequests";

// Warns the admin when pending leave requests overlap for people on the same
// team, before they approve them. Driven entirely by `team_warnings` /
// `team_warning_message` from GET /leaves/leave-requests:
//   - empty/missing list  → renders nothing
//   - one or more entries → the banner, plus a "Review Requests" panel that
//     lists every clash and repeats the same warning message.
// Strings from the API are shown exactly as returned; anything missing falls
// back to "—".
const TeamClashBanner = () => {
  const { data } = useLeaveRequests();
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const warnings = data?.team_warnings ?? [];
  if (warnings.length === 0) return null;

  const message = data?.team_warning_message || "—";

  return (
    <>
      <div className="px-4 py-3 bg-[#FFF9F2] rounded-lg border border-[#FCE3C3] flex items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <AlertTriangle
            size={24}
            strokeWidth={1.5}
            className="text-[#E37915] flex-shrink-0"
          />
          <div className="flex flex-col gap-2">
            <span className="text-base font-medium leading-6 text-[#2F2F33]">
              Multiple leave requests from one team
            </span>
            <span className="text-sm font-medium leading-5 text-[#71717A]">
              {message}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsPanelOpen(true)}
          className="text-sm font-medium leading-5 text-[#E37915] underline whitespace-nowrap hover:text-[#CF6E13]"
        >
          Review Requests
        </button>
      </div>

      {isPanelOpen && (
        <SideDrawer onClose={() => setIsPanelOpen(false)}>
          <div className="relative z-50 w-[520px] max-w-full h-full bg-white border border-[#E3E3E5] overflow-y-auto">
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#E3E3E5]">
              <h2 className="text-xl font-semibold text-[#2F2F33]">
                Team leave clashes
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setIsPanelOpen(false)}
                className="text-[#71717A] hover:text-[#2F2F33]"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="px-4 py-3 bg-[#FFF9F2] rounded-lg border border-[#FCE3C3] flex items-start gap-3">
                <AlertTriangle
                  size={20}
                  strokeWidth={1.5}
                  className="text-[#E37915] flex-shrink-0 mt-0.5"
                />
                <p className="text-sm font-medium leading-5 text-[#2F2F33]">
                  {message}
                </p>
              </div>

              <p className="text-sm text-[#71717A]">
                Check these overlaps, then approve or reject the requests from
                the table.
              </p>

              <ul className="flex flex-col gap-3">
                {warnings.map((warning, index) => (
                  <li
                    key={`${warning.employee}-${warning.start_date}-${index}`}
                    className="p-4 rounded-lg border border-[#E3E3E5] flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-base font-medium text-[#2F2F33]">
                        {warning.employee || "—"}
                      </span>
                      <span className="px-2 py-0.5 rounded-2xl bg-[#F1F1F2] text-xs font-medium text-[#71717A] whitespace-nowrap">
                        {warning.team || "—"}
                      </span>
                    </div>
                    <div className="text-sm text-[#71717A]">
                      Start Date :
                      {warning.start_date && warning.end_date
                        ? `${warning.start_date} —  End Date : ${warning.end_date}`
                        : "—"}
                    </div>
                    <div className="text-sm text-[#2F2F33]">
                      <span className="text-[#71717A]">Clashes with: </span>
                      {warning.clashes_with?.length
                        ? warning.clashes_with.join(", ")
                        : "—"}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SideDrawer>
      )}
    </>
  );
};

export default TeamClashBanner;
