import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPool, withTransaction, type DatabaseClient } from "../db/client.js";
import { runMigrations } from "../db/migrate.js";
import {
  buildRevenueChart,
  enrichCampaign,
  filterCampaigns,
  summarizeCampaigns
} from "./campaign.metrics.js";
import { parseCampaignCsv } from "./campaign.parser.js";
import {
  createCampaignImport,
  deactivateImport,
  findSeedImport,
  getActiveImport,
  getImportById,
  getImportIssues,
  getImportRecords,
  listCampaignImports
} from "./campaign.repository.js";
import type { CampaignDatasetView, CampaignImportSummary, ParsedCampaignImport } from "./campaign.types.js";

const seedSourceKey = "data/campaigns.csv";
const dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(dirname, "../../../data/campaigns.csv");

let setupPromise: Promise<void> | null = null;

async function ensureSetup() {
  setupPromise ??= runMigrations();
  await setupPromise;
}

function buildDatasetView(
  selectedImport: CampaignImportSummary | null,
  imports: CampaignImportSummary[],
  rows: Awaited<ReturnType<typeof getImportRecords>>,
  issues: Awaited<ReturnType<typeof getImportIssues>>,
  minRoas?: number,
  rejectedImport?: CampaignImportSummary
): CampaignDatasetView {
  const campaigns = filterCampaigns(rows.map(enrichCampaign), minRoas);

  return {
    import: selectedImport,
    imports,
    campaigns,
    summary: summarizeCampaigns(campaigns),
    chart: buildRevenueChart(campaigns),
    validationIssues: issues,
    rejectedImport
  };
}

async function persistParsedImport(
  client: DatabaseClient,
  parsed: ParsedCampaignImport,
  source: "seed" | "upload",
  sourceKey: string,
  filename?: string | null,
  activate = parsed.status !== "rejected"
) {
  return createCampaignImport(client, {
    source,
    sourceKey,
    filename,
    status: parsed.status,
    rowCount: parsed.rowCount,
    validRowCount: parsed.validRows.length,
    rejectedRowCount: parsed.rowCount - parsed.validRows.length,
    records: parsed.validRows,
    issues: parsed.issues,
    activate
  });
}

export async function ensureSeedImport(client: DatabaseClient) {
  const existing = await findSeedImport(client, seedSourceKey);
  if (existing) {
    if (existing.isActive) {
      await deactivateImport(client, existing.id);
      return { ...existing, isActive: false };
    }

    return existing;
  }

  const seedCsv = await readFile(seedPath, "utf8");
  const parsed = parseCampaignCsv(seedCsv);
  return persistParsedImport(client, parsed, "seed", seedSourceKey, null, false);
}

export async function getCampaignDataset(minRoas?: number, importId?: string) {
  await ensureSetup();

  return withTransaction(async (client) => {
    await ensureSeedImport(client);
    const imports = await listCampaignImports(client);
    const selectedImport = importId ? await getImportById(client, importId) : await getActiveImport(client);
    if (!selectedImport) return buildDatasetView(null, imports, [], [], minRoas);

    const rows = await getImportRecords(client, selectedImport.id);
    const issues = await getImportIssues(client, selectedImport.id);
    return buildDatasetView(selectedImport, imports, rows, issues, minRoas);
  });
}

export async function importCampaignCsv(csvText: string, filename: string | null) {
  await ensureSetup();

  return withTransaction(async (client) => {
    await ensureSeedImport(client);
    const parsed = parseCampaignCsv(csvText);
    const imported = await persistParsedImport(client, parsed, "upload", `upload:${randomUUID()}`, filename);
    const imports = await listCampaignImports(client);
    const activeImport = await getActiveImport(client);

    if (!activeImport) return buildDatasetView(null, imports, [], [], undefined, imported);

    const rows = await getImportRecords(client, activeImport.id);
    const issues = imported.status === "rejected" ? await getImportIssues(client, imported.id) : await getImportIssues(client, activeImport.id);
    return buildDatasetView(activeImport, imports, rows, issues, undefined, imported.status === "rejected" ? imported : undefined);
  });
}

export async function closeCampaignService() {
  await getPool().end();
}
