import type { ApiEnvelope, CampaignDatasetView } from "@/features/campaign-dashboard/types";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api";

async function readEnvelope<T>(response: Response): Promise<T> {
  const envelope = (await response.json()) as ApiEnvelope<T>;

  if (!envelope.success) {
    throw new Error(envelope.error.message);
  }

  return envelope.data;
}

export async function fetchCampaignDataset(minRoas?: number, importId?: string) {
  const url = new URL(`${apiBaseUrl}/campaigns`);
  if (minRoas !== undefined) url.searchParams.set("minRoas", String(minRoas));
  if (importId) url.searchParams.set("importId", importId);

  const response = await fetch(url);
  return readEnvelope<CampaignDatasetView>(response);
}

export async function uploadCampaignCsv(file: File) {
  const formData = new FormData();
  formData.set("file", file);

  const response = await fetch(`${apiBaseUrl}/campaigns/imports`, {
    method: "POST",
    body: formData
  });

  return readEnvelope<CampaignDatasetView>(response);
}
