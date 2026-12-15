import type { ReactNode } from "react";
import AdminAssistant from "../components/assistant/adminAssistant";

// Layouts stay mounted across navigation between the routes under them, so
// the assistant (and its open state, messages and polling) survives moving
// between admin pages. Each page still renders its own DashboardLayout.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AdminAssistant />
    </>
  );
}
