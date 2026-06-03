import { describe, expect, it } from "vitest";
import {
  campaignInsightRequestSchema,
  campaignInsightUnavailableSchema,
  validateProviderInsight
} from "./schemas.js";

const validProviderInsight = {
  status: "ready",
  summary: "Campaign C001 is leading on ROAS while C002 needs attention. Move a small test budget toward the stronger campaign.",
  strongCampaigns: [
    {
      campaignId: "C001",
      campaignName: "Search",
      reason: "Highest ROAS in the selected import."
    }
  ],
  underperformingCampaigns: [
    {
      campaignId: "C002",
      campaignName: "Social",
      reason: "Lowest revenue return in the selected import."
    }
  ],
  suggestedAction: "Shift a small test budget from C002 to C001."
};

describe("campaign insight schemas", () => {
  it("validates request import ids", () => {
    expect(campaignInsightRequestSchema.safeParse({ importId: "00000000-0000-4000-8000-000000000001" }).success).toBe(true);
    expect(campaignInsightRequestSchema.safeParse({ importId: "not-a-uuid" }).success).toBe(false);
  });

  it("validates unavailable insight responses", () => {
    expect(
      campaignInsightUnavailableSchema.parse({
        status: "unavailable",
        reason: "OpenAI insights require OPENAI_API_KEY.",
        import: {
          id: "00000000-0000-4000-8000-000000000001",
          source: "seed",
          filename: null,
          status: "parsed",
          validRowCount: 5,
          createdAt: "2026-06-03T00:00:00.000Z"
        }
      })
    ).toMatchObject({ status: "unavailable" });
  });

  it("accepts bounded provider insights with known campaign ids", () => {
    expect(validateProviderInsight(validProviderInsight, new Set(["C001", "C002"]))).toMatchObject({
      summary: expect.stringContaining("C001"),
      suggestedAction: expect.stringContaining("C002")
    });
  });

  it("rejects too many campaign references", () => {
    expect(() =>
      validateProviderInsight(
        {
          ...validProviderInsight,
          strongCampaigns: [
            { campaignId: "C001", campaignName: "A", reason: "A" },
            { campaignId: "C002", campaignName: "B", reason: "B" },
            { campaignId: "C003", campaignName: "C", reason: "C" },
            { campaignId: "C004", campaignName: "D", reason: "D" }
          ]
        },
        new Set(["C001", "C002", "C003", "C004"])
      )
    ).toThrow();
  });

  it("rejects missing suggested actions", () => {
    expect(() => validateProviderInsight({ ...validProviderInsight, suggestedAction: "" }, new Set(["C001", "C002"]))).toThrow();
  });

  it("rejects invented campaign ids", () => {
    expect(() => validateProviderInsight(validProviderInsight, new Set(["C001"]))).toThrow(/not in the selected dataset/);
  });
});
