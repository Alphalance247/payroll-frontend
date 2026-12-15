"use client";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import SideDrawer from "@/app/common/sideDrawer/sideDrawer";
import LoadingState from "@/app/common/loadingState";
import Button from "@/app/common/Button";
import { useFixedBonusDetails } from "@/app/hooks/useQueries/bonuses/useFixedBonusDetails";

export interface FixedBidDrawerData {
  recordId: number;
  employeeName: string;
  employeeRole?: string;
}

interface FixedBidBonusSideDrawerProps {
  data: FixedBidDrawerData;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

const NavIconBtn = ({
  onClick,
  children,
  label,
}: {
  onClick?: () => void;
  children: React.ReactNode;
  label: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="w-8 h-8 flex items-center justify-center rounded-[6px] border border-[#E3E3E5] text-[#71717A] hover:bg-[#F7F7F7] transition-colors"
  >
    {children}
  </button>
);

const OverviewRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-2 pb-4 last:pb-0">
    <span className="w-40 flex-shrink-0 text-xs font-medium text-[#71717A] pt-0.5">
      {label}
    </span>
    <span className="text-sm font-medium text-[#2F2F33]">{children}</span>
  </div>
);

const BADGE_BASE =
  "inline-flex items-center text-xs font-medium rounded-[1rem] px-2.5 py-1";

function statusBadge(status: string) {
  const s = status?.toLowerCase();
  if (s === "paid" || s === "approved" || s === "completed")
    return `${BADGE_BASE} bg-[#E9F9EF] text-[#1FB356]`;
  if (s === "failed" || s === "rejected")
    return `${BADGE_BASE} bg-[#FDEBEB] text-[#D42626]`;
  return `${BADGE_BASE} bg-[#FFF9EC] text-[#B07A0C]`;
}

function statusLabel(status: string) {
  if (!status) return "—";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function formatDate(d: string) {
  if (!d) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(d));
  } catch {
    return d;
  }
}

const FixedBidBonusSideDrawer = ({
  data,
  onClose,
  onPrev,
  onNext,
}: FixedBidBonusSideDrawerProps) => {
  const { data: response, isLoading, isError } = useFixedBonusDetails(data.recordId);

  const detail = response?.data;
  const stages = detail?.stages ?? [];

  // Derived fields from API data
  const project = detail?.project_name ?? "—";
  const projectKey = detail?.project_key ?? "—";
  const projectType = detail?.account_name ?? "—";
  const bonusStage = stages.length
    ? stages.map((s) => s.stage.charAt(0).toUpperCase() + s.stage.slice(1)).join(", ")
    : "—";
  const paymentPercentage = detail
    ? `${detail.start_percent}% / ${detail.mid_percent}% / ${detail.end_percent}%`
    : "—";
  const firstStage = stages[0];
  const lastStage = stages[stages.length - 1];
  const paymentPeriod =
    firstStage
      ? `${firstStage.period_start} – ${lastStage?.period_end ?? firstStage.period_end}`
      : "—";
  const approvedHours = stages.reduce((sum, s) => sum + (s.approved_hours ?? 0), 0);
  const totalLoggedHours = stages.reduce((sum, s) => sum + (s.logged_hours ?? 0), 0);
  const allPaymentConfirmed = stages.length > 0 && stages.every((s) => s.client_payment_confirmed);
  const allHoursApproved = stages.length > 0 && stages.every((s) => s.hours_approved);
  const paymentStatus = allPaymentConfirmed ? "paid" : "pending";
  const bonusStatus = allHoursApproved ? "approved" : "pending";
  const dateCreated = detail?.created ? formatDate(detail.created) : "—";

  const hoursReview = stages.map((s) => ({
    period: `${s.period_start} – ${s.period_end}`,
    stage: s.stage.charAt(0).toUpperCase() + s.stage.slice(1),
    hoursLogged: `${s.logged_hours}h`,
  }));

  return (
    <SideDrawer onClose={onClose}>
      <div className="relative z-50 w-[520px] h-full bg-white border-l border-[#E3E3E5] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3E3E5] flex-shrink-0">
          <div className="flex items-center gap-3">
            <NavIconBtn onClick={onClose} label="Close">
              <X size={15} strokeWidth={2} />
            </NavIconBtn>
            <span className="text-base font-medium text-[#2F2F33]">
              Employee details
            </span>
          </div>
          <div className="flex items-center gap-2">
            <NavIconBtn onClick={onPrev} label="Previous">
              <ChevronLeft size={15} strokeWidth={2} />
            </NavIconBtn>
            <NavIconBtn onClick={onNext} label="Next">
              <ChevronRight size={15} strokeWidth={2} />
            </NavIconBtn>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 pt-8 pb-6 flex flex-col gap-8">
          {/* Avatar + name */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-full bg-[#26547C] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-3xl font-medium">
                {getInitials(data.employeeName)}
              </span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <p className="text-base font-medium text-[#2F2F33]">
                {data.employeeName}
              </p>
              {data.employeeRole && (
                <p className="text-sm text-[#71717A]">{data.employeeRole}</p>
              )}
            </div>
          </div>

          <hr className="border-[#E3E3E5]" />

          {isLoading ? (
            <LoadingState message="Loading details..." />
          ) : isError ? (
            <p className="text-sm text-center text-[#CF6E13] py-10">
              Failed to load bonus details.
            </p>
          ) : detail ? (
            <>
              {/* Overview */}
              <section className="flex flex-col gap-4">
                <h3 className="text-base font-medium text-[#2F2F33]">
                  Overview
                </h3>
                <div className="flex flex-col gap-4">
                  <OverviewRow label="Project">{project}</OverviewRow>
                  <OverviewRow label="Project Key">{projectKey}</OverviewRow>
                  <OverviewRow label="Project Type">{projectType}</OverviewRow>
                  <OverviewRow label="Bonus Stage">{bonusStage}</OverviewRow>
                  <OverviewRow label="Payment Percentage">{paymentPercentage}</OverviewRow>
                  <OverviewRow label="Payment Period">{paymentPeriod}</OverviewRow>
                  <OverviewRow label="Approved Hours">{approvedHours}h</OverviewRow>
                  <OverviewRow label="Total Logged Hours">{totalLoggedHours}h</OverviewRow>
                  <OverviewRow label="Payment Status">
                    <span className={statusBadge(paymentStatus)}>
                      {statusLabel(paymentStatus)}
                    </span>
                  </OverviewRow>
                  <OverviewRow label="Bonus Status">
                    <span className={statusBadge(bonusStatus)}>
                      {statusLabel(bonusStatus)}
                    </span>
                  </OverviewRow>
                  <OverviewRow label="Date created">{dateCreated}</OverviewRow>
                </div>
              </section>

              <hr className="border-[#E3E3E5]" />

              {/* Hours Review */}
              <section className="flex flex-col gap-4">
                <h3 className="text-base font-medium text-[#2F2F33]">
                  Hours Review
                </h3>
                <div className="rounded-lg border border-[#E3E3E5] overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F7F7F7]">
                      <tr>
                        <th className="px-4 py-3 text-xs font-medium text-[#71717A] text-left">
                          Period
                        </th>
                        <th className="px-4 py-3 text-xs font-medium text-[#71717A] text-left">
                          Stage
                        </th>
                        <th className="px-4 py-3 text-xs font-medium text-[#71717A] text-left">
                          Hours Logged
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {hoursReview.map((row, i) => (
                        <tr key={i} className="border-t border-[#E3E3E5]">
                          <td className="px-4 py-3 text-[#2F2F33]">{row.period}</td>
                          <td className="px-4 py-3 text-[#2F2F33]">{row.stage}</td>
                          <td className="px-4 py-3 text-[#2F2F33]">{row.hoursLogged}</td>
                        </tr>
                      ))}
                      {hoursReview.length > 0 && (
                        <tr className="border-t border-[#E3E3E5] bg-[#F7F7F7]">
                          <td className="px-4 py-3 text-xs font-semibold text-[#2F2F33]">
                            Total
                          </td>
                          <td className="px-4 py-3" />
                          <td className="px-4 py-3 text-xs font-semibold text-[#2F2F33]">
                            {totalLoggedHours}h
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E3E3E5] bg-white">
          <Button variant="secondary" onButtonClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onButtonClick={() => {}}>
            Confirm Bonus
          </Button>
        </div>
      </div>
    </SideDrawer>
  );
};

export default FixedBidBonusSideDrawer;
