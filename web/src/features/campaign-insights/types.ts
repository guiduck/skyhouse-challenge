import type { CampaignImportSummary } from "@/features/campaign-dashboard/types";

export type CampaignInsightImport = Pick<
  CampaignImportSummary,
  "id" | "source" | "filename" | "status" | "validRowCount" | "createdAt"
>;

export type CampaignInsightReference = {
  campaignId: string;
  campaignName: string;
  reason: string;
};

export type CampaignInsightReady = {
  status: "ready";
  import: CampaignInsightImport;
  summary: string;
  strongCampaigns: CampaignInsightReference[];
  underperformingCampaigns: CampaignInsightReference[];
  suggestedAction: string;
};

export type CampaignInsightUnavailable = {
  status: "unavailable";
  import: CampaignInsightImport;
  reason: string;
};

export type CampaignInsightResponse = CampaignInsightReady | CampaignInsightUnavailable;

export class ApiClientError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}
