import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

export interface FixedBonusStage {
  id: number;
  bonus: number;
  stage: "start" | "mid" | "end";
  percent: number;
  approved_hours: number;
  period_start: string;
  period_end: string;
  hours_approved: boolean;
  hours_approved_by: number | null;
  hours_approved_on: string | null;
  client_payment_confirmed: boolean;
  client_payment_confirmed_by: number | null;
  client_payment_confirmed_on: string | null;
  client_payment_reference: string;
  converted_bonus: number | null;
  created: string;
  updated: string;
}

export interface FixedBonus {
  id: number;
  project_id: string | null;
  project_key: string | null;
  project_name: string;
  account_id: string | null;
  account_key: string | null;
  account_name: string | null;
  start_percent: number;
  mid_percent: number;
  end_percent: number;
  pay_deno: number;
  reason: string;
  stages: FixedBonusStage[];
  employee: {
    id: number;
    fullname: string;
    email: string;
  };
}

interface FixedBonusesPagination {
  has_next: boolean;
  has_previous: boolean;
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
}

interface FixedBonusesResponse {
  message: string;
  data: FixedBonus[];
  pagination: FixedBonusesPagination;
}

const fetchFixedBonuses = async (page?: number, page_size?: number) => {
  const params = new URLSearchParams();

  if (page !== undefined) params.append("page", page.toString());
  if (page_size !== undefined) params.append("page_size", page_size.toString());

  const url = params.toString()
    ? `/employees/staged-client-bonuses/list?${params.toString()}`
    : "/employees/staged-client-bonuses/list";

  const res = await axiosInstance.get<FixedBonusesResponse>(url);
  return res.data;
};

export const useFixedBonuses = (page?: number, page_size?: number) => {
  return useQuery<FixedBonusesResponse, AxiosError>({
    queryKey: ["fixed-bonuses", page, page_size],
    queryFn: () => fetchFixedBonuses(page, page_size),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};
