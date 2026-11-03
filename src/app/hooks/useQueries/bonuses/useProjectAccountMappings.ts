import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface ProjectAccountMapping {
  id: number;
  project_id: string;
  project_key: string;
  project_name: string;
  account_id: string;
  account_key: string;
  account_name: string;
  created: string;
  updated: string;
  status: "active" | "inactive";
  client_type: string;
}

interface ProjectAccountMappingsResponse {
  message: string;
  data: ProjectAccountMapping[];
}

const fetchProjectAccountMappings = async () => {
  const res = await axiosInstance.get<ProjectAccountMappingsResponse>(
    "/employees/project-account-mappings",
  );
  return res.data;
};

export const useProjectAccountMappings = () => {
  return useQuery<ProjectAccountMappingsResponse, AxiosError>({
    queryKey: ["project-account-mappings"],
    queryFn: fetchProjectAccountMappings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};
