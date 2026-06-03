import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadCampaignCsv } from "@/api/campaigns";

export function useCampaignUpload() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadCampaignCsv,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["campaign-dataset"] });
    }
  });
}
