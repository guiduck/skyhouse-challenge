import type { ApiEnvelope } from "@/features/campaign-dashboard/types";
import { ApiClientError, type CampaignInsightResponse } from "@/features/campaign-insights/types";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api";

async function readEnvelope<T>(response: Response): Promise<T> {
  const envelope = (await response.json()) as ApiEnvelope<T>;

  if (!envelope.success) {
    throw new ApiClientError(envelope.error.code, envelope.error.message);
  }

  return envelope.data;
}

export async function requestCampaignInsights(importId: string) {
  const response = await fetch(`${apiBaseUrl}/campaigns/insights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ importId })
  });

  return readEnvelope<CampaignInsightResponse>(response);
}
