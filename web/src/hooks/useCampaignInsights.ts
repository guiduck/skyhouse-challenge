import { useMutation } from "@tanstack/react-query";
import { requestCampaignInsights } from "@/api/campaign-insights";

export function useCampaignInsights() {
  return useMutation({
    mutationFn: requestCampaignInsights
  });
}
