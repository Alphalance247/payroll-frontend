"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ModalOverlay from "@/app/common/modal/modal";

interface EditLeaveBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (totalBalance: string, currentBalance: string) => void;
  initialTotalBalance?: string;
  initialCurrentBalance?: string;
  isSaving?: boolean;
}

const EditLeaveBalanceModal = ({
  isOpen,
  onClose,
  onSave,
  initialTotalBalance = "",
  initialCurrentBalance = "",
  isSaving = false,
}: EditLeaveBalanceModalProps) => {
  const [totalBalance, setTotalBalance] = useState(initialTotalBalance);
  const [currentBalance, setCurrentBalance] = useState(initialCurrentBalance);

  // Re-prefill from the latest balance every time the modal opens, rather
  // than only on first mount.
  useEffect(() => {
    if (isOpen) {
      setTotalBalance(initialTotalBalance);
      setCurrentBalance(initialCurrentBalance);
    }
  }, [isOpen, initialTotalBalance, initialCurrentBalance]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isSaving) return;
    onClose();
  };

  const handleSave = () => {
    if (!totalBalance.trim() || !currentBalance.trim()) {
      toast.error("Please fill in both leave balance fields.");
      return;
    }
    // Success/error feedback and closing the modal are driven by the actual
    // mutation result, handled by the caller — not assumed here.
    onSave(totalBalance.trim(), currentBalance.trim());
  };

  return (
    <ModalOverlay onClose={isSaving ? () => {} : handleClose}>
      <div
        className="relative z-50 w-[500px] max-w-full bg-white rounded-lg shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#E3E3E5]">
          <h2 className="text-xl font-semibold leading-7 text-[#2F2F33]">
            Edit current leave balance
          </h2>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Total leave balance
            </label>
            <input
              type="text"
              value={totalBalance}
              onChange={(e) => setTotalBalance(e.target.value)}
              className="h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium leading-5 text-[#2F2F33]">
              Current balance
            </label>
            <input
              type="text"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(e.target.value)}
              className="h-9 px-4 py-2.5 bg-white rounded-lg border border-gray-300 shadow-sm text-sm text-[#2F2F33] focus:outline-none focus:ring-1 focus:ring-[#E37915] focus:border-[#E37915]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E3E3E5] rounded-bl-lg rounded-br-lg flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="px-6 py-2 bg-white border border-[#E3E3E5] rounded-md text-sm font-semibold text-[#2F2F33] hover:bg-[#F7F7F7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-[#E37915] rounded-md text-sm font-semibold text-white hover:bg-[#CF6E13] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? "Saving…" : "Make changes"}
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
};

export default EditLeaveBalanceModal;
