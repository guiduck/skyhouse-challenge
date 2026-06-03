import { parse } from "csv-parse/sync";
import { campaignRecordInputSchema } from "./campaign.schemas.js";
import type { CampaignRecordInput, CampaignValidationIssue, ParsedCampaignImport } from "./campaign.types.js";

const requiredHeaders = ["campaign_id", "campaign_name", "spend", "revenue", "conversions", "platform"] as const;

function normalizeHeader(header: string) {
  return header.trim().toLowerCase();
}

function invalidNumberIssue(rowNumber: number, field: string): CampaignValidationIssue {
  return {
    rowNumber,
    field,
    code: "INVALID_NUMBER",
    message: `${field} must be a plain non-negative number.`,
    severity: "error"
  };
}

function parseNumber(value: unknown, rowNumber: number, field: string, integer = false) {
  const raw = String(value ?? "").trim();
  const numericPattern = integer ? /^\d+$/ : /^\d+(?:\.\d+)?$/;

  if (!numericPattern.test(raw)) {
    return { issue: invalidNumberIssue(rowNumber, field) };
  }

  const parsed = integer ? Number.parseInt(raw, 10) : Number.parseFloat(raw);
  return { value: parsed };
}

export function parseCampaignCsv(csvText: string): ParsedCampaignImport {
  let rows: Record<string, string>[];

  try {
    rows = parse(csvText, {
      columns: (headers: string[]) => headers.map(normalizeHeader),
      skip_empty_lines: true,
      trim: true
    });
  } catch {
    return {
      status: "rejected",
      rowCount: 0,
      validRows: [],
      issues: [
        {
          code: "MALFORMED_CSV",
          message: "The uploaded file could not be parsed as CSV.",
          severity: "error"
        }
      ]
    };
  }

  const actualHeaders = new Set(rows.length > 0 ? Object.keys(rows[0]) : []);
  const missingHeaders = requiredHeaders.filter((header) => !actualHeaders.has(header));

  if (missingHeaders.length > 0) {
    return {
      status: "rejected",
      rowCount: rows.length,
      validRows: [],
      issues: missingHeaders.map((header) => ({
        field: header,
        code: "MISSING_HEADER",
        message: `Missing required CSV header: ${header}.`,
        severity: "error"
      }))
    };
  }

  const seenCampaignIds = new Set<string>();
  const validRows: CampaignRecordInput[] = [];
  const issues: CampaignValidationIssue[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const campaignId = String(row.campaign_id ?? "").trim();
    const campaignName = String(row.campaign_name ?? "").trim();
    const platform = String(row.platform ?? "").trim();
    const rowIssues: CampaignValidationIssue[] = [];

    if (!campaignId) {
      rowIssues.push({
        rowNumber,
        field: "campaign_id",
        code: "MISSING_CAMPAIGN_ID",
        message: "Campaign ID is required.",
        severity: "error"
      });
    } else if (seenCampaignIds.has(campaignId)) {
      rowIssues.push({
        rowNumber,
        field: "campaign_id",
        code: "DUPLICATE_CAMPAIGN_ID",
        message: `Campaign ID ${campaignId} appears more than once in this import.`,
        severity: "error"
      });
    }

    if (!campaignName) {
      rowIssues.push({
        rowNumber,
        field: "campaign_name",
        code: "MISSING_CAMPAIGN_NAME",
        message: "Campaign name is required.",
        severity: "error"
      });
    }

    if (!platform) {
      rowIssues.push({
        rowNumber,
        field: "platform",
        code: "MISSING_PLATFORM",
        message: "Platform is required.",
        severity: "error"
      });
    }

    const spend = parseNumber(row.spend, rowNumber, "spend");
    const revenue = parseNumber(row.revenue, rowNumber, "revenue");
    const conversions = parseNumber(row.conversions, rowNumber, "conversions", true);

    for (const result of [spend, revenue, conversions]) {
      if (result.issue) rowIssues.push(result.issue);
    }

    const candidate = {
      campaignId,
      campaignName,
      platform,
      spend: spend.value ?? Number.NaN,
      revenue: revenue.value ?? Number.NaN,
      conversions: conversions.value ?? Number.NaN,
      rowNumber
    };
    const parsed = campaignRecordInputSchema.safeParse(candidate);

    if (!parsed.success && rowIssues.length === 0) {
      rowIssues.push({
        rowNumber,
        code: "INVALID_ROW",
        message: "Campaign row is invalid.",
        severity: "error"
      });
    }

    if (rowIssues.length > 0) {
      issues.push(...rowIssues);
      return;
    }

    seenCampaignIds.add(campaignId);
    validRows.push(parsed.success ? parsed.data : candidate);
  });

  return {
    status: validRows.length === 0 ? "rejected" : issues.length > 0 ? "partially_valid" : "parsed",
    rowCount: rows.length,
    validRows,
    issues
  };
}
