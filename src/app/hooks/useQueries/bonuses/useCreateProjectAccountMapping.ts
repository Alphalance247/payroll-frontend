import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";
import toast from "react-hot-toast";

export interface CreateProjectAccountMappingPayload {
  project_id: string;
  project_key: string;
  project_name: string;
  account_id: string;
  account_key: string;
  account_name: string;
}

const createProjectAccountMapping = async (
  payload: CreateProjectAccountMappingPayload,
) => {
  const res = await axiosInstance.post(
    "/employees/project-account-mappings",
    payload,
  );
  return res.data;
};

export const useCreateProjectAccountMapping = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, AxiosError, CreateProjectAccountMappingPayload>({
    mutationFn: createProjectAccountMapping,
    onSuccess: () => {
      toast.success("Project account mapping created successfully");
      queryClient.invalidateQueries({ queryKey: ["project-account-mappings"] });
      onSuccess?.();
    },
    onError: (err) => {
      const message =
        (err.response?.data as { message?: string })?.message ||
        "Failed to create mapping. Please try again.";
      toast.error(message);
    },
  });
};
