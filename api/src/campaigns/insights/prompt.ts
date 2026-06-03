import type { CampaignInsightPromptInput } from "./types.js";

export function buildCampaignInsightPrompt(input: CampaignInsightPromptInput) {
  const payload = {
    import: input.import,
    summary: input.summary,
    campaigns: input.campaigns.map((campaign) => ({
      campaignId: campaign.campaignId,
      campaignName: campaign.campaignName,
      platform: campaign.platform,
      spend: campaign.spend,
      revenue: campaign.revenue,
      conversions: campaign.conversions,
      roas: campaign.roas,
      cpa: campaign.cpa,
      performanceBand: campaign.performanceBand
    }))
  };

  return [
    "You are analyzing a selected SkyHouse campaign CSV import for a reviewer.",
    "Use only the campaign data and calculated metrics in this prompt.",
    "The dashboard minimum ROAS filter is not part of this input; analyze the full selected import.",
    "Return only JSON. Do not include markdown or commentary.",
    "The JSON must match this shape:",
    JSON.stringify({
      status: "ready",
      summary: "2-3 sentence plain-English summary of strong campaigns, weak campaigns, and one action.",
      strongCampaigns: [
        {
          campaignId: "Campaign ID from the selected dataset",
          campaignName: "Campaign name from the selected dataset",
          reason: "Concise reason"
        }
      ],
      underperformingCampaigns: [
        {
          campaignId: "Campaign ID from the selected dataset",
          campaignName: "Campaign name from the selected dataset",
          reason: "Concise reason"
        }
      ],
      suggestedAction: "One concise recommendation"
    }),
    "Use one to three strongCampaigns and one to three underperformingCampaigns when the dataset supports them.",
    "Every campaignId must come from the selected dataset.",
    "Selected import data:",
    JSON.stringify(payload)
  ].join("\n");
}
