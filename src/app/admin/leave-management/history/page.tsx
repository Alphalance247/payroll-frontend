"use client";
import { useRouter } from "next/navigation";
import ProtectedRoute from "../../../common/protectedRoute";
import DashboardLayout from "../../../common/DashBoardLayout";
import LeaveHistoryScreen from "../../../components/leave/leaveHistoryScreen";

const LeaveHistoryPage = () => {
  const router = useRouter();

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <main className="p-4 md:p-6 lg:p-10 overflow-y-scroll">
          <LeaveHistoryScreen onBack={() => router.push("/admin/leave-management")} />
        </main>
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default LeaveHistoryPage;
