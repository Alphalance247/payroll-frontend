"use client";
import { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import ModalOverlay from "@/app/common/modal/modal";

const HOLIDAY_TYPES = [
  "Sick leave",
  "Annual leave",
  "Casual leave",
  "Maternity leave",
];

interface RaiseLeaveRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeName: string;
  employeeEmail: string;
}

const RaiseLeaveRequestModal = ({
  isOpen,
  onClose,
  employeeName,
  employeeEmail,
}: RaiseLeaveRequestModalProps) => {
  const [contactNumber, setContactNumber] = useState("");
  const [emergencyTimeOff, setEmergencyTimeOff] = useState("");
  const [holidayType, setHolidayType] = useState("");
  const [payType, setPayType] = useState<"paid" | "unpaid" | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalDaysOff, setTotalDaysOff] = useState("");

  if (!isOpen) return null;

  const resetAndClose = () => {
    setContactNumber("");
    setEmergencyTimeOff("");
    setHolidayType("");
    setPayType(null);
    setStartDate("");
    setEndDate("");
    setTotalDaysOff("");
    onClose();
  };

  const handleSubmit = () => {
    if (!holidayType || !startDate || !endDate || !payType) {
      toast.error("Please fill in all required fields.");
      return;
    }
    toast.success("Leave request raised.");
    resetAndClose();
  };

  return (
    <ModalOverlay onClose={resetAndClose}>
      <div
        className="relative z-50 w-[500px] max-w-full max-h-[90vh] bg-white rounded-lg shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#E3E3E5]">
          <h2 className="text-xl font-semibold leading-7 text-[#2F2F33]">
            Raise a leave request
          </h2>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-6 overflow-y-auto">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Name
            </label>
            <div className="h-9 px-4 py-2.5 bg-[#F9FAFB] rounded-lg border border-gray-300 shadow-sm flex items-center text-base text-[#A0A0A8]">
              {employeeName}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Email Address
            </label>
            <div className="h-9 px-4 py-2.5 bg-[#F9FAFB] rounded-lg border border-gray-300 shadow-sm flex items-center text-base text-[#A0A0A8]">
              {employeeEmail}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Contact Number
            </label>
            <input
              type="text"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Emergency Time Off
            </label>
            <div className="relative">
              <select
                value={emergencyTimeOff}
                onChange={(e) => setEmergencyTimeOff(e.target.value)}
                className="w-full h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] appearance-none focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
              >
                <option value="">Select an option</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Holiday Type
            </label>
            <div className="relative">
              <select
                value={holidayType}
                onChange={(e) => setHolidayType(e.target.value)}
                className="w-full h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] appearance-none focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
              >
                <option value="">Select a holiday type</option>
                {HOLIDAY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Total Working days off
            </label>
            <label className="h-6 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={payType === "paid"}
                onChange={() => setPayType("paid")}
                className="size-4 rounded-sm border-gray-300 cursor-pointer"
              />
              <span className="text-base font-normal text-[#71717A]">
                Paid
              </span>
            </label>
            <label className="h-6 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={payType === "unpaid"}
                onChange={() => setPayType("unpaid")}
                className="size-4 rounded-sm border-gray-300 cursor-pointer"
              />
              <span className="text-base font-normal text-[#71717A]">
                Unpaid
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Holiday Start Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
              />
              <Calendar
                size={16}
                strokeWidth={1.5}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Holiday End Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
              />
              <Calendar
                size={16}
                strokeWidth={1.5}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Total Working days off
            </label>
            <input
              type="text"
              value={totalDaysOff}
              onChange={(e) => setTotalDaysOff(e.target.value)}
              className="h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E3E3E5] rounded-bl-lg rounded-br-lg flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={resetAndClose}
            className="px-6 py-2 bg-white border border-[#E3E3E5] rounded-md text-sm font-semibold text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-6 py-2 bg-[#E37915] rounded-md text-sm font-semibold text-white hover:bg-[#CF6E13] transition-colors"
          >
            Raise Request
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
};

export default RaiseLeaveRequestModal;
