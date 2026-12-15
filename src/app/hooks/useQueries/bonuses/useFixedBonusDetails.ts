import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/app/utils/axios";
import { AxiosError } from "axios";

interface ActionBy {
  id: number;
  fullname: string;
}

export interface FixedBonusDetailStage {
  id: number;
  bonus: number;
  stage: "start" | "mid" | "end";
  percent: number;
  period_start: string;
  period_end: string;
  approved_hours: number;
  logged_hours: number;
  hours_approved: boolean;
  hours_approved_by: ActionBy | null;
  hours_approved_on: string | null;
  client_payment_confirmed: boolean;
  client_payment_confirmed_by: ActionBy | null;
  client_payment_confirmed_on: string | null;
  client_payment_reference: string;
  converted_bonus: number | null;
  created: string;
  updated: string;
}

export interface FixedBonusDetail {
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
  stages: FixedBonusDetailStage[];
  employee: {
    id: number;
    fullname: string;
    email: string;
  };
  created: string;
  updated: string;
}

interface TimelineEntry {
  action_title: string;
  action: string;
  action_by: ActionBy;
  created: string;
  updated: string;
}

interface FixedBonusDetailsResponse {
  message: string;
  data: FixedBonusDetail;
  timeline: TimelineEntry[];
}

const fetchFixedBonusDetails = async (id: number) => {
  const res = await axiosInstance.get<FixedBonusDetailsResponse>(
    `/employees/staged-client-bonuses/${id}`,
  );
  return res.data;
};

export const useFixedBonusDetails = (id: number | null) => {
  return useQuery<FixedBonusDetailsResponse, AxiosError>({
    queryKey: ["fixed-bonus-details", id],
    queryFn: () => fetchFixedBonusDetails(id!),
    enabled: id != null,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};
