import { describe, expect, it, vi } from "vitest";
import { getCampaignInsight } from "./service.js";
import { CampaignInsightError } from "./types.js";
import type { CampaignImportSummary, CampaignRecordInput } from "../campaign.types.js";

const importId = "00000000-0000-4000-8000-000000000001";

const parsedImport: CampaignImportSummary = {
  id: importId,
  source: "seed",
  filename: null,
  status: "parsed",
  isActive: false,
  rowCount: 2,
  validRowCount: 2,
  rejectedRowCount: 0,
  createdAt: "2026-06-03T00:00:00.000Z"
};

const rows: CampaignRecordInput[] = [
  {
    campaignId: "C001",
    campaignName: "Search",
    platform: "Google",
    spend: 100,
    revenue: 500,
    conversions: 25,
    rowNumber: 2
  },
  {
    campaignId: "C002",
    campaignName: "Social",
    platform: "Meta",
    spend: 100,
    revenue: 120,
    conversions: 10,
    rowNumber: 3
  }
];

function createDeps(overrides: Partial<Parameters<typeof getCampaignInsight>[1]> = {}) {
  return {
    runMigrations: vi.fn(),
    withTransaction: async <T>(callback: (client: unknown) => Promise<T>) => callback({}),
    ensureSeedImport: vi.fn(),
    getImportById: vi.fn().mockResolvedValue(parsedImport),
    getImportRecords: vi.fn().mockResolvedValue(rows),
    apiKey: "test-key",
    model: "test-model",
    provider: {
      generateInsight: vi.fn().mockResolvedValue({
        summary: "C001 is strongest while C002 is weaker. Move budget toward C001.",
        strongCampaigns: [{ campaignId: "C001", campaignName: "Search", reason: "Highest ROAS." }],
        underperformingCampaigns: [{ campaignId: "C002", campaignName: "Social", reason: "Lowest ROAS." }],
        suggestedAction: "Shift a small test budget from C002 to C001."
      })
    },
    ...overrides
  };
}

describe("campaign insight service", () => {
  it("returns unavailable without calling the provider when no key is configured", async () => {
    const deps = createDeps({ apiKey: "" });

    await expect(getCampaignInsight(importId, deps)).resolves.toMatchObject({
      status: "unavailable",
      reason: "OpenAI insights require OPENAI_API_KEY."
    });
    expect(deps.provider.generateInsight).not.toHaveBeenCalled();
  });

  it("returns ready insights for valid provider output", async () => {
    const deps = createDeps();

    await expect(getCampaignInsight(importId, deps)).resolves.toMatchObject({
      status: "ready",
      import: { id: importId },
      strongCampaigns: [{ campaignId: "C001" }],
      suggestedAction: expect.stringContaining("C001")
    });
    expect(deps.provider.generateInsight).toHaveBeenCalledWith(expect.stringContaining("C001"));
  });

  it("rejects unknown imports", async () => {
    const deps = createDeps({ getImportById: vi.fn().mockResolvedValue(null) });

    await expect(getCampaignInsight(importId, deps)).rejects.toMatchObject({
      code: "CAMPAIGN_IMPORT_NOT_FOUND",
      statusCode: 404
    });
  });

  it("rejects rejected imports", async () => {
    const deps = createDeps({ getImportById: vi.fn().mockResolvedValue({ ...parsedImport, status: "rejected" }) });

    await expect(getCampaignInsight(importId, deps)).rejects.toMatchObject({
      code: "CAMPAIGN_DATASET_EMPTY",
      statusCode: 422
    });
  });

  it("rejects imports with zero accepted rows", async () => {
    const deps = createDeps({ getImportRecords: vi.fn().mockResolvedValue([]) });

    await expect(getCampaignInsight(importId, deps)).rejects.toMatchObject({
      code: "CAMPAIGN_DATASET_EMPTY",
      statusCode: 422
    });
  });

  it("maps provider failures to safe errors", async () => {
    const deps = createDeps({
      provider: {
        generateInsight: vi.fn().mockRejectedValue(new CampaignInsightError("OPENAI_PROVIDER_ERROR", "safe", 502))
      }
    });

    await expect(getCampaignInsight(importId, deps)).rejects.toMatchObject({
      code: "OPENAI_PROVIDER_ERROR",
      statusCode: 502
    });
  });

  it("maps invalid model responses to validation errors", async () => {
    const deps = createDeps({
      provider: {
        generateInsight: vi.fn().mockResolvedValue({
          summary: "Invalid",
          strongCampaigns: [{ campaignId: "C999", campaignName: "Invented", reason: "Invented." }],
          underperformingCampaigns: [],
          suggestedAction: "Act."
        })
      }
    });

    await expect(getCampaignInsight(importId, deps)).rejects.toMatchObject({
      code: "OPENAI_RESPONSE_INVALID",
      statusCode: 502
    });
  });
});
