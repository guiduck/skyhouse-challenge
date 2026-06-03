import path from "node:path";
import request from "supertest";
import { describe, expect, it } from "vitest";
import {
  calculateMetrics,
  createBugHuntApp,
  filterCampaignsByMinRoas,
  summarizeCampaigns,
  type BugHuntRawCampaign
} from "./campaign-dashboard.js";

const fixtureRows: BugHuntRawCampaign[] = [
  {
    campaign_id: "C001",
    campaign_name: "High ROAS",
    spend: "100.00",
    revenue: "400.00",
    conversions: "10",
    platform: "Google"
  },
  {
    campaign_id: "C002",
    campaign_name: "Double Digit ROAS",
    spend: "100.00",
    revenue: "1000.00",
    conversions: "20",
    platform: "Facebook"
  },
  {
    campaign_id: "C003",
    campaign_name: "Low ROAS",
    spend: "200.50",
    revenue: "100.00",
    conversions: "5",
    platform: "TikTok"
  }
];

const campaignCsvPath = path.resolve(process.cwd(), "../data/campaigns.csv");

describe("Part 3 bug hunt campaign dashboard fixture", () => {
  it("BUG 1: registers JSON body parsing middleware by calling express.json()", async () => {
    const response = await request(createBugHuntApp(campaignCsvPath))
      .post("/api/campaigns/filter")
      .send({ minRoas: 4 })
      .expect(200);

    expect(response.body.data.every((campaign: { roas: string }) => parseFloat(campaign.roas) >= 4)).toBe(true);
  });

  it("BUG 2: calculates ROAS as revenue divided by spend", () => {
    const [campaign] = calculateMetrics([fixtureRows[0]]);

    expect(campaign.roas).toBe("4.00");
  });

  it("BUG 3: returns a safe error message instead of the full Error object", async () => {
    const response = await request(createBugHuntApp("data/missing-campaigns.csv")).get("/api/campaigns").expect(500);

    expect(response.body.success).toBe(false);
    expect(typeof response.body.error).toBe("string");
    expect(response.body.error).toContain("missing-campaigns.csv");
    expect(response.body.error).not.toHaveProperty("stack");
  });

  it("BUG 4: compares ROAS values numerically when filtering", () => {
    const campaigns = calculateMetrics(fixtureRows);
    const filtered = filterCampaignsByMinRoas(campaigns, 4);

    expect(filtered.map((campaign) => campaign.campaign_id)).toEqual(["C001", "C002"]);
  });

  it("BUG 5: parses CSV spend strings as numbers before aggregating summary spend", () => {
    const campaigns = calculateMetrics(fixtureRows);
    const summary = summarizeCampaigns(campaigns);

    expect(summary.totalSpend).toBe(400.5);
    expect(summary.totalRevenue).toBe(1500);
    expect(summary.overallRoas).toBe("3.75");
  });
});
