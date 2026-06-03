import type { CampaignChartItem, CampaignRecord, CampaignRecordInput, CampaignSummary } from "./campaign.types.js";

export function calculateRoas(revenue: number, spend: number) {
  return spend === 0 ? null : revenue / spend;
}

export function calculateCpa(spend: number, conversions: number) {
  return conversions === 0 ? null : spend / conversions;
}

export function getPerformanceBand(roas: number | null) {
  if (roas === null) return "unavailable";
  if (roas >= 3) return "high";
  if (roas >= 1.5) return "watch";
  return "low";
}

export function enrichCampaign(row: CampaignRecordInput): CampaignRecord {
  const roas = calculateRoas(row.revenue, row.spend);
  const cpa = calculateCpa(row.spend, row.conversions);

  return {
    ...row,
    roas,
    cpa,
    performanceBand: getPerformanceBand(roas)
  };
}

export function filterCampaigns(campaigns: CampaignRecord[], minRoas?: number) {
  if (minRoas === undefined) return campaigns;
  return campaigns.filter((campaign) => campaign.roas !== null && campaign.roas >= minRoas);
}

export function summarizeCampaigns(campaigns: CampaignRecord[]): CampaignSummary {
  const totalSpend = campaigns.reduce((sum, campaign) => sum + campaign.spend, 0);
  const totalRevenue = campaigns.reduce((sum, campaign) => sum + campaign.revenue, 0);

  return {
    campaignCount: campaigns.length,
    totalSpend,
    totalRevenue,
    overallRoas: calculateRoas(totalRevenue, totalSpend)
  };
}

export function buildRevenueChart(campaigns: CampaignRecord[]): CampaignChartItem[] {
  return campaigns.map((campaign) => ({
    campaignId: campaign.campaignId,
    campaignName: campaign.campaignName,
    revenue: campaign.revenue
  }));
}
