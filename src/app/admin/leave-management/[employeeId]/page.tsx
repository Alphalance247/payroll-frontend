import ProtectedRoute from "../../../common/protectedRoute";
import DashboardLayout from "../../../common/DashBoardLayout";
import EmployeeLeaveDetailScreen from "../../../components/leave/employeeLeaveDetailScreen";

const EmployeeLeaveDetailPage = async ({
  params,
}: {
  params: Promise<{ employeeId: string }>;
}) => {
  const { employeeId } = await params;

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <main className="p-4 md:p-6 lg:p-10 overflow-y-scroll">
          <EmployeeLeaveDetailScreen employeeId={employeeId} />
        </main>
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default EmployeeLeaveDetailPage;
