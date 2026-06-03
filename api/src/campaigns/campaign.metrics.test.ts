import { describe, expect, it } from "vitest";
import {
  buildRevenueChart,
  enrichCampaign,
  filterCampaigns,
  summarizeCampaigns
} from "./campaign.metrics.js";

const rows = [
  {
    campaignId: "C001",
    campaignName: "High",
    platform: "Google",
    spend: 100,
    revenue: 400,
    conversions: 10,
    rowNumber: 2
  },
  {
    campaignId: "C002",
    campaignName: "Watch",
    platform: "Meta",
    spend: 100,
    revenue: 200,
    conversions: 0,
    rowNumber: 3
  },
  {
    campaignId: "C003",
    campaignName: "Unavailable",
    platform: "TikTok",
    spend: 0,
    revenue: 50,
    conversions: 5,
    rowNumber: 4
  }
].map(enrichCampaign);

describe("campaign metrics", () => {
  it("calculates ROAS, CPA, and performance bands", () => {
    expect(rows[0]).toMatchObject({ roas: 4, cpa: 10, performanceBand: "high" });
    expect(rows[1]).toMatchObject({ roas: 2, cpa: null, performanceBand: "watch" });
    expect(rows[2]).toMatchObject({ roas: null, cpa: 0, performanceBand: "unavailable" });
  });

  it("summarizes filtered campaigns", () => {
    const filtered = filterCampaigns(rows, 3);
    const summary = summarizeCampaigns(filtered);

    expect(filtered.map((campaign) => campaign.campaignId)).toEqual(["C001"]);
    expect(summary).toEqual({
      campaignCount: 1,
      totalSpend: 100,
      totalRevenue: 400,
      overallRoas: 4
    });
  });

  it("builds revenue chart data from the visible campaigns", () => {
    expect(buildRevenueChart(filterCampaigns(rows, 3))).toEqual([
      { campaignId: "C001", campaignName: "High", revenue: 400 }
    ]);
  });
});
