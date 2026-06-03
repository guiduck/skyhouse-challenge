import express from "express";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse/sync";

export type BugHuntRawCampaign = {
  campaign_id: string;
  campaign_name: string;
  spend: string;
  revenue: string;
  conversions: string;
  platform: string;
};

export type BugHuntCampaign = BugHuntRawCampaign & {
  roas: string;
  cpa: string;
};

const repositoryRoot = path.basename(process.cwd()) === "api" ? path.resolve(process.cwd(), "..") : process.cwd();
const defaultDataFilePath = path.resolve(repositoryRoot, "data/campaigns.csv");

export async function loadCampaignData(filePath = defaultDataFilePath): Promise<BugHuntRawCampaign[]> {
  const csv = await readFile(filePath, "utf8");

  return parse(csv, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as BugHuntRawCampaign[];
}

export function calculateMetrics(campaigns: BugHuntRawCampaign[]): BugHuntCampaign[] {
  return campaigns.map((campaign) => {
    const spend = parseFloat(campaign.spend);
    const revenue = parseFloat(campaign.revenue);
    const conversions = parseInt(campaign.conversions, 10);
    const roas = revenue / spend;
    const cpa = spend / conversions;

    return {
      ...campaign,
      roas: roas.toFixed(2),
      cpa: cpa.toFixed(2)
    };
  });
}

export function filterCampaignsByMinRoas(campaigns: BugHuntCampaign[], minRoas: number) {
  return campaigns.filter((campaign) => parseFloat(campaign.roas) >= minRoas);
}

export function summarizeCampaigns(campaigns: BugHuntCampaign[]) {
  const totalSpend = campaigns.reduce((acc, campaign) => acc + parseFloat(campaign.spend), 0);
  const totalRevenue = campaigns.reduce((acc, campaign) => acc + parseFloat(campaign.revenue), 0);

  return {
    totalSpend,
    totalRevenue,
    overallRoas: (totalRevenue / totalSpend).toFixed(2)
  };
}

export function createBugHuntApp(dataFilePath = defaultDataFilePath) {
  const app = express();

  app.use(express.json());

  app.get("/api/campaigns", async (_req, res) => {
    try {
      const raw = await loadCampaignData(dataFilePath);
      const campaigns = calculateMetrics(raw);
      res.json({ success: true, data: campaigns });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load campaign data.";
      res.status(500).json({ success: false, error: message });
    }
  });

  app.post("/api/campaigns/filter", async (req, res) => {
    const raw = await loadCampaignData(dataFilePath);
    const campaigns = calculateMetrics(raw);
    const minRoas = Number(req.body.minRoas);
    const filtered = filterCampaignsByMinRoas(campaigns, minRoas);

    res.json({ success: true, data: filtered });
  });

  app.get("/api/summary", async (_req, res) => {
    const raw = await loadCampaignData(dataFilePath);
    const campaigns = calculateMetrics(raw);
    res.json(summarizeCampaigns(campaigns));
  });

  return app;
}
