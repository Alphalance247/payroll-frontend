import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface TempoAccount {
  id: string;
  key: string;
  name: string;
}

interface TempoAccountsResponse {
  message: string;
  data: TempoAccount[];
}

const fetchTempoAccounts = async () => {
  const res = await axiosInstance.get<TempoAccountsResponse>(
    "/employees/tempo-accounts",
  );
  return res.data;
};

export const useTempoAccounts = () => {
  return useQuery<TempoAccountsResponse, AxiosError>({
    queryKey: ["tempo-accounts"],
    queryFn: fetchTempoAccounts,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};
