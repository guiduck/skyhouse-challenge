import type { CampaignImportSummary, CampaignRecord, CampaignSummary } from "../campaign.types.js";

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

export type CampaignInsightPromptInput = {
  import: CampaignInsightImport;
  campaigns: CampaignRecord[];
  summary: CampaignSummary;
};

export class CampaignInsightError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode = 400
  ) {
    super(message);
    this.name = "CampaignInsightError";
  }
}
