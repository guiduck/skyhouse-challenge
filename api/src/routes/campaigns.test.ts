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
  app.use("/api", createCampaignRouter(service));
  return app;
}

describe("campaign routes", () => {
  it("returns the active dataset", async () => {
    const service = {
      getCampaignDataset: vi.fn().mockResolvedValue(dataset),
      importCampaignCsv: vi.fn()
    };
    const response = await request(createTestApp(service)).get("/api/campaigns").expect(200);

    expect(response.body).toEqual({ success: true, data: dataset });
    expect(service.getCampaignDataset).toHaveBeenCalledWith(undefined, undefined);
  });

  it("passes numeric minimum ROAS filters", async () => {
    const service = {
      getCampaignDataset: vi.fn().mockResolvedValue(dataset),
      importCampaignCsv: vi.fn()
    };
    await request(createTestApp(service)).get("/api/campaigns?minRoas=3").expect(200);

    expect(service.getCampaignDataset).toHaveBeenCalledWith(3, undefined);
  });

  it("passes selected import ids", async () => {
    const service = {
      getCampaignDataset: vi.fn().mockResolvedValue(dataset),
      importCampaignCsv: vi.fn()
    };
    await request(createTestApp(service)).get("/api/campaigns?importId=00000000-0000-4000-8000-000000000001").expect(200);

    expect(service.getCampaignDataset).toHaveBeenCalledWith(undefined, "00000000-0000-4000-8000-000000000001");
  });

  it("rejects invalid filters safely", async () => {
    const service = {
      getCampaignDataset: vi.fn().mockResolvedValue(dataset),
      importCampaignCsv: vi.fn()
    };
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
    const service = {
      getCampaignDataset: vi.fn().mockResolvedValue(dataset),
      importCampaignCsv: vi.fn().mockResolvedValue(dataset)
    };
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
    const service = {
      getCampaignDataset: vi.fn().mockResolvedValue(dataset),
      importCampaignCsv: vi.fn()
    };
    const response = await request(createTestApp(service)).post("/api/campaigns/imports").expect(400);

    expect(response.body.error.code).toBe("MISSING_FILE");
  });
});
