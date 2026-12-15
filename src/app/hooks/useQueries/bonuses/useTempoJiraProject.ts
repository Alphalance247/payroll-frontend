import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface JiraProject {
  id: string;
  name: string;
  key: string;
}

interface JiraProjectsResponse {
  data: JiraProject[];
}

const fetchTempoJiraProjects = async () => {
  const url = "/employees/jira-projects";
  const res = await axiosInstance.get<JiraProjectsResponse | null>(url);

  return res.data;
};

export const useTempoJiraProject = () => {
  return useQuery<JiraProjectsResponse | null, AxiosError>({
    queryKey: ["tempo-jira-projects"],
    queryFn: () => fetchTempoJiraProjects(),
    staleTime: 1000 * 60 * 5, // data fresh for 5 minutes
    retry: 1,
  });
};
