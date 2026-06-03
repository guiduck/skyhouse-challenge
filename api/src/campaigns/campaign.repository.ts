import { randomUUID } from "node:crypto";
import type { DatabaseClient } from "../db/client.js";
import type {
  CampaignImportSource,
  CampaignImportStatus,
  CampaignImportSummary,
  CampaignRecordInput,
  CampaignValidationIssue
} from "./campaign.types.js";

type ImportRow = {
  id: string;
  source: CampaignImportSource;
  filename: string | null;
  status: CampaignImportStatus;
  is_active: boolean;
  row_count: number;
  valid_row_count: number;
  rejected_row_count: number;
  created_at: Date;
};

type RecordRow = {
  campaign_id: string;
  campaign_name: string;
  platform: string;
  spend: string;
  revenue: string;
  conversions: number;
  row_number: number;
};

type IssueRow = {
  row_number: number | null;
  field: string | null;
  code: string;
  message: string;
  severity: "warning" | "error";
};

export type CreateImportInput = {
  source: CampaignImportSource;
  sourceKey: string;
  filename?: string | null;
  status: CampaignImportStatus;
  rowCount: number;
  validRowCount: number;
  rejectedRowCount: number;
  records: CampaignRecordInput[];
  issues: CampaignValidationIssue[];
  activate: boolean;
};

export function mapImportRow(row: ImportRow): CampaignImportSummary {
  return {
    id: row.id,
    source: row.source,
    filename: row.filename,
    status: row.status,
    isActive: row.is_active,
    rowCount: Number(row.row_count),
    validRowCount: Number(row.valid_row_count),
    rejectedRowCount: Number(row.rejected_row_count),
    createdAt: row.created_at.toISOString()
  };
}

function mapRecordRow(row: RecordRow): CampaignRecordInput {
  return {
    campaignId: row.campaign_id,
    campaignName: row.campaign_name,
    platform: row.platform,
    spend: Number(row.spend),
    revenue: Number(row.revenue),
    conversions: Number(row.conversions),
    rowNumber: Number(row.row_number)
  };
}

function mapIssueRow(row: IssueRow): CampaignValidationIssue {
  return {
    rowNumber: row.row_number ?? undefined,
    field: row.field ?? undefined,
    code: row.code,
    message: row.message,
    severity: row.severity
  };
}

export async function findSeedImport(client: DatabaseClient, sourceKey: string) {
  const result = await client.query<ImportRow>(
    "select * from campaign_imports where source = 'seed' and source_key = $1 limit 1",
    [sourceKey]
  );
  return result.rows[0] ? mapImportRow(result.rows[0]) : null;
}

export async function getActiveImport(client: DatabaseClient) {
  const result = await client.query<ImportRow>("select * from campaign_imports where is_active = true limit 1");
  return result.rows[0] ? mapImportRow(result.rows[0]) : null;
}

export async function deactivateImport(client: DatabaseClient, importId: string) {
  await client.query("update campaign_imports set is_active = false where id = $1", [importId]);
}

export async function getImportById(client: DatabaseClient, importId: string) {
  const result = await client.query<ImportRow>("select * from campaign_imports where id = $1 limit 1", [importId]);
  return result.rows[0] ? mapImportRow(result.rows[0]) : null;
}

export async function listCampaignImports(client: DatabaseClient) {
  const result = await client.query<ImportRow>(
    `select *
     from campaign_imports
     order by created_at desc`
  );
  return result.rows.map(mapImportRow);
}

export async function getImportRecords(client: DatabaseClient, importId: string) {
  const result = await client.query<RecordRow>(
    `select campaign_id, campaign_name, platform, spend, revenue, conversions, row_number
     from campaign_records
     where import_id = $1
     order by row_number asc`,
    [importId]
  );
  return result.rows.map(mapRecordRow);
}

export async function getImportIssues(client: DatabaseClient, importId: string) {
  const result = await client.query<IssueRow>(
    `select row_number, field, code, message, severity
     from campaign_validation_issues
     where import_id = $1
     order by row_number nulls first, field nulls first, code asc`,
    [importId]
  );
  return result.rows.map(mapIssueRow);
}

export async function createCampaignImport(client: DatabaseClient, input: CreateImportInput) {
  const id = randomUUID();

  if (input.activate) {
    await client.query("update campaign_imports set is_active = false where is_active = true");
  }

  const importResult = await client.query<ImportRow>(
    `insert into campaign_imports
      (id, source, source_key, filename, status, row_count, valid_row_count, rejected_row_count, is_active)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning *`,
    [
      id,
      input.source,
      input.sourceKey,
      input.filename ?? null,
      input.status,
      input.rowCount,
      input.validRowCount,
      input.rejectedRowCount,
      input.activate
    ]
  );

  for (const record of input.records) {
    await client.query(
      `insert into campaign_records
        (import_id, campaign_id, campaign_name, platform, spend, revenue, conversions, row_number)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        id,
        record.campaignId,
        record.campaignName,
        record.platform,
        record.spend,
        record.revenue,
        record.conversions,
        record.rowNumber
      ]
    );
  }

  for (const issue of input.issues) {
    await client.query(
      `insert into campaign_validation_issues
        (import_id, row_number, field, code, message, severity)
       values ($1, $2, $3, $4, $5, $6)`,
      [id, issue.rowNumber ?? null, issue.field ?? null, issue.code, issue.message, issue.severity]
    );
  }

  return mapImportRow(importResult.rows[0]);
}
