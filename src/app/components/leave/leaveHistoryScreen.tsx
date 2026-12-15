"use client";
import { ChevronLeft } from "lucide-react";
import LeaveHistoryTable from "./leaveHistoryTable";

interface LeaveHistoryScreenProps {
  onBack: () => void;
}

const LeaveHistoryScreen = ({ onBack }: LeaveHistoryScreenProps) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-sm font-semibold text-[#E37915] hover:text-[#CF6E13] transition-colors"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          Back
        </button>

        <h1 className="text-2xl font-semibold leading-8 text-[#2F2F33]">
          Leave History
        </h1>
      </div>

      <LeaveHistoryTable />
    </div>
  );
};

export default LeaveHistoryScreen;
