import { JSX } from "react";
import TeamManagementDetails from "@/app/components/employee-managemnt/Team-Management/teamManagementDetails";

export default async function TeamManagementDetailsPage({
  params,
}: {
  params: Promise<{ teamManagementDetails: string }>;
}): Promise<JSX.Element> {
  const { teamManagementDetails } = await params;

  return (
    <TeamManagementDetails teamManagementDetails={teamManagementDetails} />
  );
}
