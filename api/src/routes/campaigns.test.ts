import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createCampaignRouter, type CampaignRouteService } from "./campaigns.js";

const dataset = {
  import: {
    id: "import-1",
    source: "seed" as const,
    filename: null,
    status: "parsed" as const,
    isActive: true,
    rowCount: 1,
    validRowCount: 1,
    rejectedRowCount: 0,
    createdAt: "2026-06-03T00:00:00.000Z"
  },
  imports: [
    {
      id: "import-1",
      source: "seed" as const,
      filename: null,
      status: "parsed" as const,
      isActive: true,
      rowCount: 1,
      validRowCount: 1,
      rejectedRowCount: 0,
      createdAt: "2026-06-03T00:00:00.000Z"
    }
  ],
  campaigns: [],
  summary: {
    campaignCount: 0,
    totalSpend: 0,
    totalRevenue: 0,
    overallRoas: null
  },
  chart: [],
  validationIssues: []
};

function createTestApp(service: CampaignRouteService) {
  const app = express();
  app.use(express.json());
  app.use("/api", createCampaignRouter(service));
  return app;
}

function createService(overrides: Partial<CampaignRouteService> = {}): CampaignRouteService {
  return {
    getCampaignDataset: vi.fn().mockResolvedValue(dataset),
    importCampaignCsv: vi.fn(),
    getCampaignInsight: vi.fn(),
    ...overrides
  };
}

describe("campaign routes", () => {
  it("returns the active dataset", async () => {
    const service = createService();
    const response = await request(createTestApp(service)).get("/api/campaigns").expect(200);

    expect(response.body).toEqual({ success: true, data: dataset });
    expect(service.getCampaignDataset).toHaveBeenCalledWith(undefined, undefined);
  });

  it("passes numeric minimum ROAS filters", async () => {
    const service = createService();
    await request(createTestApp(service)).get("/api/campaigns?minRoas=3").expect(200);

    expect(service.getCampaignDataset).toHaveBeenCalledWith(3, undefined);
  });

  it("passes selected import ids", async () => {
    const service = createService();
    await request(createTestApp(service)).get("/api/campaigns?importId=00000000-0000-4000-8000-000000000001").expect(200);

    expect(service.getCampaignDataset).toHaveBeenCalledWith(undefined, "00000000-0000-4000-8000-000000000001");
  });

  it("rejects invalid filters safely", async () => {
    const service = createService();
    const response = await request(createTestApp(service)).get("/api/campaigns?minRoas=-1").expect(400);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INVALID_FILTER",
        message: "Minimum ROAS must be a non-negative number."
      }
    });
  });

  it("uploads CSV files", async () => {
    const service = createService({ importCampaignCsv: vi.fn().mockResolvedValue(dataset) });
    const response = await request(createTestApp(service))
      .post("/api/campaigns/imports")
      .attach("file", Buffer.from("campaign_id,campaign_name,spend,revenue,conversions,platform\nC001,A,1,2,1,Google"), {
        filename: "campaigns.csv",
        contentType: "text/csv"
      })
      .expect(201);

    expect(response.body).toEqual({ success: true, data: dataset });
    expect(service.importCampaignCsv).toHaveBeenCalledWith(expect.stringContaining("campaign_id"), "campaigns.csv");
  });

  it("returns safe errors for missing upload files", async () => {
    const service = createService();
    const response = await request(createTestApp(service)).post("/api/campaigns/imports").expect(400);

    expect(response.body.error.code).toBe("MISSING_FILE");
  });

  it("generates campaign insights for selected imports", async () => {
    const insight = {
      status: "ready" as const,
      import: {
        id: "00000000-0000-4000-8000-000000000001",
        source: "seed" as const,
        filename: null,
        status: "parsed" as const,
        validRowCount: 1,
        createdAt: "2026-06-03T00:00:00.000Z"
      },
      summary: "C001 is strongest. Shift budget toward it.",
      strongCampaigns: [],
      underperformingCampaigns: [],
      suggestedAction: "Shift budget toward C001."
    };
    const service = createService({ getCampaignInsight: vi.fn().mockResolvedValue(insight) });
    const response = await request(createTestApp(service))
      .post("/api/campaigns/insights")
      .send({ importId: "00000000-0000-4000-8000-000000000001" })
      .expect(200);

    expect(response.body).toEqual({ success: true, data: insight });
    expect(service.getCampaignInsight).toHaveBeenCalledWith("00000000-0000-4000-8000-000000000001");
  });

  it("rejects missing insight import ids safely", async () => {
    const service = createService();
    const response = await request(createTestApp(service)).post("/api/campaigns/insights").send({}).expect(400);

    expect(response.body.error.code).toBe("CAMPAIGN_DATASET_REQUIRED");
    expect(service.getCampaignInsight).not.toHaveBeenCalled();
  });

  it("returns safe insight service errors", async () => {
    const { CampaignInsightError } = await import("../campaigns/insights/types.js");
    const service = createService({
      getCampaignInsight: vi
        .fn()
        .mockRejectedValue(new CampaignInsightError("OPENAI_PROVIDER_ERROR", "OpenAI could not generate insights right now.", 502))
    });
    const response = await request(createTestApp(service))
      .post("/api/campaigns/insights")
      .send({ importId: "00000000-0000-4000-8000-000000000001" })
      .expect(502);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "OPENAI_PROVIDER_ERROR",
        message: "OpenAI could not generate insights right now."
      }
    });
  });
});
