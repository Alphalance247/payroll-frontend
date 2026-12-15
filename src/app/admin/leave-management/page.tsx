"use client";
import ProtectedRoute from "../../common/protectedRoute";
import DashboardLayout from "../../common/DashBoardLayout";
import AdminLeaveManagementScreen from "../../components/leave/adminLeaveManagementScreen";

const LeaveManagement = () => {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <main className="p-4 md:p-6 lg:p-10 overflow-y-scroll">
          <AdminLeaveManagementScreen />
        </main>
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default LeaveManagement;
