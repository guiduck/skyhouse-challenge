import { useQuery } from "@tanstack/react-query";
import { fetchCampaignDataset } from "@/api/campaigns";

export const campaignDatasetQueryKey = (minRoas?: number, importId?: string) =>
  ["campaign-dataset", minRoas ?? "all", importId ?? "active"] as const;

export function useCampaignDataset(minRoas?: number, importId?: string) {
  return useQuery({
    queryKey: campaignDatasetQueryKey(minRoas, importId),
    queryFn: () => fetchCampaignDataset(minRoas, importId)
  });
}
