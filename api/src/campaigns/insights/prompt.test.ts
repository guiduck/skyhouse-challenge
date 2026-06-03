import { describe, expect, it } from "vitest";
import { buildCampaignInsightPrompt } from "./prompt.js";
import type { CampaignInsightPromptInput } from "./types.js";

const input: CampaignInsightPromptInput = {
  import: {
    id: "00000000-0000-4000-8000-000000000001",
    source: "seed",
    filename: null,
    status: "parsed",
    validRowCount: 2,
    createdAt: "2026-06-03T00:00:00.000Z"
  },
  campaigns: [
    {
      campaignId: "C001",
      campaignName: "Search",
      platform: "Google",
      spend: 100,
      revenue: 500,
      conversions: 25,
      rowNumber: 2,
      roas: 5,
      cpa: 4,
      performanceBand: "high"
    },
    {
      campaignId: "C002",
      campaignName: "Social",
      platform: "Meta",
      spend: 100,
      revenue: 120,
      conversions: 10,
      rowNumber: 3,
      roas: 1.2,
      cpa: 10,
      performanceBand: "low"
    }
  ],
  summary: {
    campaignCount: 2,
    totalSpend: 200,
    totalRevenue: 620,
    overallRoas: 3.1
  }
};

describe("campaign insight prompt builder", () => {
  it("includes full selected import rows and metrics", () => {
    const prompt = buildCampaignInsightPrompt(input);

    expect(prompt).toContain("00000000-0000-4000-8000-000000000001");
    expect(prompt).toContain("C001");
    expect(prompt).toContain("C002");
    expect(prompt).toContain("\"overallRoas\":3.1");
    expect(prompt).toContain("\"performanceBand\":\"high\"");
  });

  it("excludes dashboard filter state and frontend prompt text", () => {
    const prompt = buildCampaignInsightPrompt(input);

    expect(prompt).not.toMatch(/"minRoas"|userPrompt|frontend prompt/i);
  });

  it("asks for strict bounded JSON output", () => {
    const prompt = buildCampaignInsightPrompt(input);

    expect(prompt).toContain("Return only JSON");
    expect(prompt).toContain("2-3 sentence");
    expect(prompt).toContain("one to three");
    expect(prompt).toContain("campaignId");
    expect(prompt).toContain("suggestedAction");
  });
});
