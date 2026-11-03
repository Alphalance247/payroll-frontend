"use client";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Check } from "lucide-react";
import DashboardLayout from "@/app/common/DashBoardLayout";
import Heading from "@/app/common/heading";
import Button from "@/app/common/Button";
import TableActionMenu from "@/app/common/tableActionMenu";
import TablePagination from "@/app/common/tablePagination";
import LoadingState from "@/app/common/loadingState";
import ErrorFetch from "@/app/common/errorFetch";
import BonusEmptyState from "@/app/components/Bonus/bonusEmptyState";
import AddFixedBonusModal from "@/app/components/bonuses/addFixedBonusModal";
import DeleteFixedBonusModal from "@/app/components/bonuses/deleteFixedBonusModal";
import EditFixedBonusModal from "@/app/components/bonuses/editFixedBonusModal";
import FixedBidBonusSideDrawer from "@/app/common/sideDrawer/fixedBidBonusSideDrawer";
import type { FixedBidDrawerData } from "@/app/common/sideDrawer/fixedBidBonusSideDrawer";
import { useFixedBonuses } from "@/app/hooks/useQueries/bonuses/useFixedBonuses";
import type { FixedBonus } from "@/app/hooks/useQueries/bonuses/useFixedBonuses";

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function paymentStatusStyle(confirmed: boolean) {
  return confirmed
    ? "bg-[#E9F9EF] text-[#1FB356]"
    : "bg-[#FFF9EC] text-[#B07A0C]";
}

// function bonusStatusStyle(approved: boolean) {
//   return approved
//     ? "bg-[#E9F9EF] text-[#1FB356]"
//     : "bg-[#FFF9EC] text-[#B07A0C]";
// }

const BADGE_BASE =
  "inline-flex items-center text-xs font-medium rounded-[1rem] px-2.5 py-1";

const FixedBidBonusPage = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [drawerData, setDrawerData] = useState<FixedBidDrawerData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    name: string;
    stages: ("start" | "mid" | "end")[];
  } | null>(null);
  const [editRecord, setEditRecord] = useState<FixedBonus | null>(null);

  const { data, isLoading, isError, refetch } = useFixedBonuses(page, pageSize);

  const filtered = useMemo(() => {
    const records = data?.data ?? [];
    if (!searchQuery) return records;
    const q = searchQuery.toLowerCase();
    return records.filter(
      (r) =>
        r.employee.fullname.toLowerCase().includes(q) ||
        r.project_name.toLowerCase().includes(q),
    );
  }, [data, searchQuery]);

  const isAllSelected =
    filtered.length > 0 && filtered.every((r) => selectedIds.includes(r.id));

  const toggleSelectAll = () =>
    setSelectedIds(isAllSelected ? [] : filtered.map((r) => r.id));

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  return (
    <DashboardLayout>
      <main className="py-4 md:py-6 lg:py-10 overflow-y-scroll px-10 relative">
        <div className="flex items-center justify-between mb-8">
          <Heading
            user="Fixed Bid Bonus"
            subHead="Manage fixed bid bonus records across projects and payment stages."
            flexDirection="column"
          />
          <Button
            variant="primary"
            onButtonClick={() => setAddModalOpen(true)}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            Create Fixed Bonus
          </Button>
        </div>

        <div className="bg-white rounded-md border border-[#E3E3E5]">
          {/* Toolbar */}
          <div className="flex items-center justify-between py-5 px-6 border-b border-[#E3E3E5]">
            <div className="relative w-[273px]">
              <input
                type="text"
                placeholder="Search project"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-[8px] border border-[#E3E3E5] rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] w-4 h-4" />
            </div>

            <button
              type="button"
              className="flex items-center gap-x-2 px-4 py-2 rounded-lg border border-[#D3D3D6] bg-white text-sm font-medium text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors"
            >
              <SlidersHorizontal size={14} strokeWidth={2} />
              Filter
            </button>
          </div>

          {/* Bulk action toolbar */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-1 px-6 py-3 border-b border-[#E3E3E5] bg-white">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors"
              >
                <Check size={14} strokeWidth={2} />
                Clear {selectedIds.length} selected
              </button>

              <div className="w-px h-4 bg-[#E3E3E5] mx-1" />

              <button
                type="button"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors"
              >
                <Check size={14} strokeWidth={2} />
                Approve bonus
              </button>

              <div className="w-px h-4 bg-[#E3E3E5] mx-1" />

              {/* <button
                type="button"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-[#D92D20] hover:bg-[#FFF1F0] transition-colors"
                onClick={() => {
                  // Handle single delete action here
                  setDeleteTarget({
                    id: record.id,
                    name: record.employee.fullname,
                    stages: (record.stages ?? []).map((s) => s.stage),
                  });
                }}
              >
                <Trash2 size={14} strokeWidth={2} />
                Delete bonus
              </button> */}
            </div>
          )}

          {isLoading ? (
            <LoadingState message="Loading fixed bonuses..." />
          ) : isError ? (
            <ErrorFetch
              message="Failed to load fixed bonuses. Please try again."
              onRefetch={refetch}
              smallWindow
            />
          ) : filtered.length === 0 ? (
            <BonusEmptyState
              title="No fixed bonuses yet"
              subtitle="Fixed bid bonus records will appear here once they've been created."
            />
          ) : (
            <div
              className="overflow-x-auto rounded-lg relative"
              style={{ overflowY: "visible" }}
            >
              <table className="w-full min-w-[2000px] border-b border-[#E3E3E5]">
                <thead className="bg-[#F7F7F7]">
                  <tr>
                    <th className="px-4 py-[14px] w-[40px]">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 cursor-pointer"
                        aria-label="Select all"
                      />
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[180px]">
                      Name
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[120px]">
                      Project
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[110px]">
                      Project Key
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[110px]">
                      Bonus Stage
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[140px]">
                      Payment Percentage
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[130px]">
                      Payment Period
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[130px]">
                      Approved Hours
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[130px]">
                      Hours Breakdown
                    </th>
                    <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[130px]">
                      Payment Status
                    </th>
                    {/* <th className="px-4 py-[14px] text-sm font-medium text-[#71717A] text-left min-w-[120px]">
                      Bonus Status
                    </th> */}
                    <th className="px-4 py-[14px] w-[60px]" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((record) => {
                    const isSelected = selectedIds.includes(record.id);
                    const stages = record.stages ?? [];
                    const stageNames =
                      stages
                        .map(
                          (s) =>
                            s.stage.charAt(0).toUpperCase() + s.stage.slice(1),
                        )
                        .join(", ") || "—";
                    const payPct = `${record.start_percent}% / ${record.mid_percent}% / ${record.end_percent}%`;
                    const firstStage = stages[0];
                    const lastStage = stages[stages.length - 1];
                    const payPeriod = firstStage
                      ? `${firstStage.period_start} – ${lastStage?.period_end ?? firstStage.period_end}`
                      : "—";
                    const totalApprovedHours = stages.reduce(
                      (sum, s) => sum + (s.approved_hours ?? 0),
                      0,
                    );
                    const hoursBreakdown =
                      stages
                        .map(
                          (s) =>
                            `${s.stage.charAt(0).toUpperCase() + s.stage.slice(1)}: ${s.approved_hours}h`,
                        )
                        .join(", ") || "—";
                    const allPaymentConfirmed =
                      stages.length > 0 &&
                      stages.every((s) => s.client_payment_confirmed);
                    // const allHoursApproved =
                    //   stages.length > 0 &&
                    //   stages.every((s) => s.hours_approved);

                    return (
                      <tr
                        key={record.id}
                        className={`border-b border-[#E3E3E5] last:border-b-0 text-[#2F2F33] ${
                          isSelected ? "bg-[#FFF9F2]" : ""
                        }`}
                      >
                        <td className="px-4 py-[14px] w-[40px]">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(record.id)}
                            className="rounded border-gray-300 cursor-pointer"
                            aria-label={`Select ${record.employee.fullname}`}
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-[#26547C] text-white flex items-center justify-center text-xs font-semibold uppercase flex-shrink-0">
                              {getInitials(record.employee.fullname)}
                            </div>
                            <span className="text-sm font-medium">
                              {record.employee.fullname}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          {record.project_name || "—"}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          {record.project_key ?? "—"}
                        </td>

                        <td className="px-4 py-4 text-sm">{stageNames}</td>
                        <td className="px-4 py-4 text-sm">{payPct}</td>
                        <td className="px-4 py-4 text-sm whitespace-nowrap">
                          {payPeriod}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          {totalApprovedHours}h
                        </td>
                        <td className="px-4 py-4 text-sm">{hoursBreakdown}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`${BADGE_BASE} ${paymentStatusStyle(allPaymentConfirmed)}`}
                          >
                            {allPaymentConfirmed ? "Paid" : "Pending"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-sm">
                          <TableActionMenu
                            items={[
                              {
                                label: "View Details",
                                onClick: () =>
                                  setDrawerData({
                                    recordId: record.id,
                                    employeeName: record.employee.fullname,
                                  }),
                              },
                              {
                                label: "Edit",
                                onClick: () => setEditRecord(record),
                              },
                              {
                                label: "Delete",
                                onClick: () =>
                                  setDeleteTarget({
                                    id: record.id,
                                    name: record.employee.fullname,
                                    stages: (record.stages ?? []).map(
                                      (s) => s.stage,
                                    ),
                                  }),
                                variant: "danger",
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <TablePagination
                currentPage={data?.pagination?.page ?? page}
                totalPages={data?.pagination?.total_pages ?? 1}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </div>
          )}
        </div>
      </main>

      {drawerData && (
        <FixedBidBonusSideDrawer
          data={drawerData}
          onClose={() => setDrawerData(null)}
        />
      )}

      <AddFixedBonusModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={() => setAddModalOpen(false)}
      />

      {deleteTarget && (
        <DeleteFixedBonusModal
          isOpen
          bonusId={deleteTarget.id}
          employeeName={deleteTarget.name}
          stages={deleteTarget.stages}
          onClose={() => setDeleteTarget(null)}
          onSuccess={() => setDeleteTarget(null)}
        />
      )}

      {editRecord && (
        <EditFixedBonusModal
          isOpen
          record={editRecord}
          onClose={() => setEditRecord(null)}
          onSuccess={() => setEditRecord(null)}
        />
      )}
    </DashboardLayout>
  );
};

export default FixedBidBonusPage;
