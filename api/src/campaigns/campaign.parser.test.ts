import { describe, expect, it } from "vitest";
import { parseCampaignCsv } from "./campaign.parser.js";

describe("parseCampaignCsv", () => {
  it("normalizes headers and ignores extra columns", () => {
    const parsed = parseCampaignCsv(
      [
        " Campaign_ID ,Campaign_Name,Spend,Revenue,Conversions,Platform,Extra",
        "C001,Search,100.50,400.25,10,Google,ignored"
      ].join("\n")
    );

    expect(parsed.status).toBe("parsed");
    expect(parsed.validRows).toEqual([
      {
        campaignId: "C001",
        campaignName: "Search",
        spend: 100.5,
        revenue: 400.25,
        conversions: 10,
        platform: "Google",
        rowNumber: 2
      }
    ]);
  });

  it("rejects missing required headers", () => {
    const parsed = parseCampaignCsv("campaign_id,campaign_name,spend\nC001,Search,100");

    expect(parsed.status).toBe("rejected");
    expect(parsed.issues.map((issue) => issue.code)).toContain("MISSING_HEADER");
  });

  it("keeps valid rows and reports invalid rows for partial imports", () => {
    const parsed = parseCampaignCsv(
      [
        "campaign_id,campaign_name,spend,revenue,conversions,platform",
        "C001,Search,100,400,10,Google",
        "C002,Bad,$100,200,5,Facebook",
        "C001,Duplicate,100,200,5,TikTok"
      ].join("\n")
    );

    expect(parsed.status).toBe("partially_valid");
    expect(parsed.validRows).toHaveLength(1);
    expect(parsed.issues.map((issue) => issue.code)).toEqual(["INVALID_NUMBER", "DUPLICATE_CAMPAIGN_ID"]);
  });

  it("rejects uploads with zero valid rows", () => {
    const parsed = parseCampaignCsv(
      ["campaign_id,campaign_name,spend,revenue,conversions,platform", "C001,Bad,-1,200,5,Facebook"].join("\n")
    );

    expect(parsed.status).toBe("rejected");
    expect(parsed.validRows).toHaveLength(0);
  });
});
