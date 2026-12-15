"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import ModalOverlay from "@/app/common/modal/modal";
import Button from "@/app/common/Button";
import { toast } from "react-hot-toast";
import axiosInstance from "@/app/utils/axios";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteFixedBonusModalProps {
  isOpen: boolean;
  bonusId: number;
  employeeName: string;
  stages: ("start" | "mid" | "end")[];
  onClose: () => void;
  onSuccess?: () => void;
}

export default function DeleteFixedBonusModal({
  isOpen,
  bonusId,
  employeeName,
  stages,
  onClose,
  onSuccess,
}: DeleteFixedBonusModalProps) {
  const [isPending, setIsPending] = useState(false);
  const queryClient = useQueryClient();

  if (!isOpen) return null;

  const handleDelete = async () => {
    setIsPending(true);
    try {
      await Promise.all(
        stages.map((stageName) =>
          axiosInstance.delete(
            `/employees/staged-client-bonuses/${bonusId}/stages/${stageName}/approve-hours`,
          ),
        ),
      );
      toast.success("Fixed bonus deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["fixed-bonuses"] });
      onClose();
      onSuccess?.();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to delete fixed bonus. Please try again.";
      toast.error(message);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <ModalOverlay onClose={onClose}>
      <div
        className="relative z-50 w-full max-w-[400px] bg-white rounded-md shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-[#FEE4E2] flex items-center justify-center mb-4">
            <Trash2 size={22} className="text-[#D92D20]" />
          </div>
          <h2 className="text-base font-semibold text-[#2F2F33] mb-1">
            Delete Fixed Bonus
          </h2>
          <p className="text-sm text-[#71717A]">
            Are you sure you want to delete the fixed bonus for{" "}
            <span className="font-medium text-[#2F2F33]">{employeeName}</span>?
            This action cannot be undone.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#F0F0F3]">
          <Button
            variant="secondary"
            onButtonClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#D92D20] hover:bg-[#B91C1C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? "Deleting..." : "Delete Bonus"}
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
}
