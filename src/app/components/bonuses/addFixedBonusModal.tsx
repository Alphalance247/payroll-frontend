"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp, Calendar } from "lucide-react";
import ModalOverlay from "@/app/common/modal/modal";
import Button from "@/app/common/Button";
import { useTempoJiraProject } from "@/app/hooks/useQueries/bonuses/useTempoJiraProject";
import { useEmployeeListData } from "@/app/hooks/useQueries/useEmployeeData";
import { useCreateFixedBonus } from "@/app/hooks/useQueries/bonuses/useCreateFixedBonus";
import { toast } from "react-hot-toast";

interface StageData {
  period_start: string;
  period_end: string;
  percent: string;
  approved_hours: string;
}

const EMPTY_STAGE: StageData = {
  period_start: "",
  period_end: "",
  percent: "",
  approved_hours: "",
};

type StageName = "start" | "mid" | "end";

const STAGE_LABELS: Record<StageName, string> = {
  start: "Start",
  mid: "Mid",
  end: "End",
};

const INPUT_CLASS =
  "w-full px-3 py-2 border border-[#E3E3E5] rounded-lg text-sm text-[#2F2F33] bg-white focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915] placeholder:text-[#A1A1AA]";

const LABEL_CLASS = "block text-xs font-medium text-[#71717A] mb-1.5";

interface StageSectionProps {
  name: StageName;
  data: StageData;
  isOpen: boolean;
  onToggle: () => void;
  onFieldChange: (field: keyof StageData, value: string) => void;
}

function StageSection({
  name,
  data,
  isOpen,
  onToggle,
  onFieldChange,
}: StageSectionProps) {
  return (
    <div className="border border-[#E3E3E5] rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-[#F7F7F7] transition-colors"
      >
        <span className="text-sm font-medium text-[#2F2F33]">
          {STAGE_LABELS[name]}
        </span>
        {isOpen ? (
          <ChevronUp size={16} className="text-[#71717A]" />
        ) : (
          <ChevronDown size={16} className="text-[#71717A]" />
        )}
      </button>

      {isOpen && (
        <div className="px-4 pb-4 pt-3 flex flex-col gap-4 border-t border-[#E3E3E5]">
          {/* Start date + End date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Start date</label>
              <div className="relative">
                <Calendar
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none"
                />
                <input
                  type="date"
                  value={data.period_start}
                  onChange={(e) =>
                    onFieldChange("period_start", e.target.value)
                  }
                  className={`${INPUT_CLASS} pl-8`}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>End date</label>
              <div className="relative">
                <Calendar
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none"
                />
                <input
                  type="date"
                  value={data.period_end}
                  onChange={(e) => onFieldChange("period_end", e.target.value)}
                  className={`${INPUT_CLASS} pl-8`}
                />
              </div>
            </div>
          </div>

          {/* Payment Percentage */}
          <div>
            <label className={LABEL_CLASS}>Payment Percentage</label>
            <input
              type="text"
              value={data.percent}
              onChange={(e) => onFieldChange("percent", e.target.value)}
              placeholder="e.g. 20"
              className={INPUT_CLASS}
            />
          </div>

          {/* Approved Hours */}
          <div>
            <label className={LABEL_CLASS}>Approved Hours</label>
            <input
              type="text"
              value={data.approved_hours}
              onChange={(e) => onFieldChange("approved_hours", e.target.value)}
              placeholder="e.g. 20"
              className={INPUT_CLASS}
            />
          </div>

          {/* Notes/Reason — only on Start */}
        </div>
      )}
    </div>
  );
}

interface AddFixedBonusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AddFixedBonusModal({
  isOpen,
  onClose,
  onSuccess,
}: AddFixedBonusModalProps) {
  const [employeeId, setEmployeeId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projectKey, setProjectKey] = useState("");
  const [projectName, setProjectName] = useState("");
  const [notes, setNotes] = useState("");
  const [stages, setStages] = useState<Record<StageName, StageData>>({
    start: { ...EMPTY_STAGE },
    mid: { ...EMPTY_STAGE },
    end: { ...EMPTY_STAGE },
  });
  const [openStages, setOpenStages] = useState<Record<StageName, boolean>>({
    start: true,
    mid: false,
    end: false,
  });
  const [createAnother, setCreateAnother] = useState(false);

  const { data: projectsData } = useTempoJiraProject();
  const { data: employeesData } = useEmployeeListData();
  const { mutate, isPending } = useCreateFixedBonus(() => {
    if (createAnother) {
      resetForm();
    } else {
      handleClose();
      onSuccess?.();
    }
  });

  if (!isOpen) return null;

  const projects = projectsData?.data ?? [];
  const employees = employeesData?.employees ?? [];

  const resetForm = () => {
    setEmployeeId("");
    setProjectId("");
    setProjectKey("");
    setProjectName("");
    setNotes("");
    setStages({
      start: { ...EMPTY_STAGE },
      mid: { ...EMPTY_STAGE },
      end: { ...EMPTY_STAGE },
    });
    setOpenStages({ start: true, mid: false, end: false });
  };

  const handleClose = () => {
    resetForm();
    setCreateAnother(false);
    onClose();
  };

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = projects.find((p) => p.id === e.target.value);
    setProjectId(selected?.id ?? "");
    setProjectKey(selected?.key ?? "");
    setProjectName(selected?.name ?? "");
  };

  const handleStageFieldChange = (
    stage: StageName,
    field: keyof StageData,
    value: string,
  ) => {
    setStages((prev) => ({
      ...prev,
      [stage]: { ...prev[stage], [field]: value },
    }));
  };

  const toggleStage = (stage: StageName) =>
    setOpenStages((prev) => ({ ...prev, [stage]: !prev[stage] }));

  const handleSubmit = () => {
    if (!employeeId || !projectId) return;

    const totalPercent =
      (parseFloat(stages.start.percent) || 0) +
      (parseFloat(stages.mid.percent) || 0) +
      (parseFloat(stages.end.percent) || 0);

    if (totalPercent !== 100) {
      toast.error(
        `Stage percentages must add up to 100%. Current total: ${totalPercent}%`,
      );
      return;
    }

    mutate({
      employee: employeeId,
      project_id: projectId,
      project_key: projectKey,
      project_name: projectName,
      reason: notes,
      pay_deno: 1,
      start_percent: parseFloat(stages.start.percent) || 0,
      mid_percent: parseFloat(stages.mid.percent) || 0,
      end_percent: parseFloat(stages.end.percent) || 0,
      stages: (["start", "mid", "end"] as StageName[]).map((s) => ({
        stage: s,
        period_start: stages[s].period_start,
        period_end: stages[s].period_end,
        percent: parseFloat(stages[s].percent) || 0,
        approved_hours: parseFloat(stages[s].approved_hours) || 0,
      })),
    });
  };

  const readonlyInputClass =
    "w-full px-3 py-2 border border-[#E3E3E5] rounded-lg text-sm text-[#71717A] bg-[#F1F1F2] focus:outline-none cursor-default";

  const selectClass =
    "w-full px-3 py-2 border border-[#E3E3E5] rounded-lg text-sm text-[#2F2F33] bg-white appearance-none focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915] cursor-pointer";

  const topLabelClass = "block text-sm font-medium text-[#2F2F33] mb-1.5";

  return (
    <ModalOverlay onClose={handleClose}>
      <div
        className="relative z-50 w-full max-w-[480px] bg-white rounded-md shadow-xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-5 border-b border-[#F0F0F3] flex-shrink-0">
          <h2 className="text-base font-semibold text-[#2F2F33]">
            Add Fixed Bonus
          </h2>
        </div>

        {/* Scrollable body */}
        <div className="px-6 py-5 space-y-4 overflow-y-auto flex-1">
          {/* Employee */}
          <div>
            <label className={topLabelClass}>Select employee</label>
            <div className="relative">
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className={selectClass}
              >
                <option value="" disabled>
                  Select an employee
                </option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.fullname}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none"
              />
            </div>
          </div>

          {/* Project */}
          <div>
            <label className={topLabelClass}>Project</label>
            <div className="relative">
              <select
                value={projectId}
                onChange={handleProjectChange}
                className={selectClass}
              >
                <option value="" disabled>
                  Select a project
                </option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none"
              />
            </div>
          </div>

          {/* Project ID — auto-filled */}
          <div>
            <label className={topLabelClass}>Project ID</label>
            <input
              type="text"
              value={projectId}
              readOnly
              className={readonlyInputClass}
            />
          </div>

          {/* Project Key — auto-filled */}
          <div>
            <label className={topLabelClass}>Project Key</label>
            <input
              type="text"
              value={projectKey}
              readOnly
              className={readonlyInputClass}
            />
          </div>

          {/* Stage accordions */}
          {(["start", "mid", "end"] as StageName[]).map((name) => (
            <StageSection
              key={name}
              name={name}
              data={stages[name]}
              isOpen={openStages[name]}
              onToggle={() => toggleStage(name)}
              onFieldChange={(field, value) =>
                handleStageFieldChange(name, field, value)
              }
            />
          ))}

          <div>
            <label className={LABEL_CLASS}>Notes/Reason</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              required
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#F0F0F3] flex-shrink-0">
          <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-[#2F2F33]">
            <input
              type="checkbox"
              checked={createAnother}
              onChange={(e) => setCreateAnother(e.target.checked)}
              className="rounded border-gray-300 cursor-pointer accent-[#E37915]"
            />
            Create another
          </label>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onButtonClick={handleClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onButtonClick={handleSubmit}
              className={`${!employeeId || !projectId || isPending || !notes ? "opacity-50 cursor-not-allowed" : ""}`}
              disabled={!employeeId || !projectId || isPending || !notes}
            >
              {isPending ? "Creating..." : "Create Bonus"}
            </Button>
          </div>
        </div>
      </div>
    </ModalOverlay>
  );
}
