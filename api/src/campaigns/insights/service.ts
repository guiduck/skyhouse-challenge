import type { DatabaseClient } from "../../db/client.js";
import { withTransaction } from "../../db/client.js";
import { runMigrations } from "../../db/migrate.js";
import { env } from "../../config/env.js";
import { enrichCampaign, summarizeCampaigns } from "../campaign.metrics.js";
import { buildCampaignInsightPrompt } from "./prompt.js";
import {
  createOpenAiCampaignInsightProvider,
  getOpenAiUnavailableReason,
  type CampaignInsightProvider
} from "./provider.js";
import { validateProviderInsight } from "./schemas.js";
import { CampaignInsightError, type CampaignInsightImport } from "./types.js";
import { ensureSeedImport } from "../campaign.service.js";
import { getImportById, getImportRecords } from "../campaign.repository.js";
import type { CampaignImportSummary } from "../campaign.types.js";

export type CampaignInsightServiceDeps = {
  runMigrations?: typeof runMigrations;
  withTransaction?: typeof withTransaction;
  ensureSeedImport?: typeof ensureSeedImport;
  getImportById?: typeof getImportById;
  getImportRecords?: typeof getImportRecords;
  provider?: CampaignInsightProvider;
  apiKey?: string;
  model?: string;
};

export async function getCampaignInsight(importId: string, deps: CampaignInsightServiceDeps = {}) {
  const migrate = deps.runMigrations ?? runMigrations;
  const transaction = deps.withTransaction ?? withTransaction;
  const loadSeed = deps.ensureSeedImport ?? ensureSeedImport;
  const loadImport = deps.getImportById ?? getImportById;
  const loadRecords = deps.getImportRecords ?? getImportRecords;
  const apiKey = deps.apiKey ?? env.OPENAI_API_KEY;
  const model = deps.model ?? env.OPENAI_MODEL;

  await migrate();

  return transaction(async (client: DatabaseClient) => {
    await loadSeed(client);

    const selectedImport = await loadImport(client, importId);
    if (!selectedImport) {
      throw new CampaignInsightError("CAMPAIGN_IMPORT_NOT_FOUND", "Selected campaign import was not found.", 404);
    }

    if (selectedImport.status === "rejected") {
      throw new CampaignInsightError("CAMPAIGN_DATASET_EMPTY", "Select a campaign import with accepted rows before generating insights.", 422);
    }

    const rows = await loadRecords(client, selectedImport.id);
    if (rows.length === 0) {
      throw new CampaignInsightError("CAMPAIGN_DATASET_EMPTY", "Select a campaign import with accepted rows before generating insights.", 422);
    }

    const insightImport = mapInsightImport(selectedImport);
    const unavailableReason = getOpenAiUnavailableReason(apiKey);
    if (unavailableReason) {
      return {
        status: "unavailable" as const,
        import: insightImport,
        reason: unavailableReason
      };
    }
    if (!apiKey) {
      throw new CampaignInsightError("OPENAI_PROVIDER_ERROR", "OpenAI could not generate insights right now.", 502);
    }

    const campaigns = rows.map(enrichCampaign);
    const prompt = buildCampaignInsightPrompt({
      import: insightImport,
      campaigns,
      summary: summarizeCampaigns(campaigns)
    });
    const provider = deps.provider ?? createOpenAiCampaignInsightProvider({ apiKey, model });
    const rawInsight = await provider.generateInsight(prompt);

    try {
      const validated = validateProviderInsight(rawInsight, new Set(campaigns.map((campaign) => campaign.campaignId)));
      return {
        status: "ready" as const,
        import: insightImport,
        summary: validated.summary,
        strongCampaigns: validated.strongCampaigns,
        underperformingCampaigns: validated.underperformingCampaigns,
        suggestedAction: validated.suggestedAction
      };
    } catch (error) {
      if (error instanceof CampaignInsightError) throw error;
      throw new CampaignInsightError("OPENAI_RESPONSE_INVALID", "OpenAI returned an invalid insight response.", 502);
    }
  });
}

function mapInsightImport(selectedImport: CampaignImportSummary): CampaignInsightImport {
  return {
    id: selectedImport.id,
    source: selectedImport.source,
    filename: selectedImport.filename,
    status: selectedImport.status,
    validRowCount: selectedImport.validRowCount,
    createdAt: selectedImport.createdAt
  };
}
