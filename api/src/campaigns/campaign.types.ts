export type CampaignImportSource = "seed" | "upload";
export type CampaignImportStatus = "parsed" | "partially_valid" | "rejected";
export type CampaignPerformanceBand = "high" | "watch" | "low" | "unavailable";
export type CampaignValidationSeverity = "warning" | "error";

export type CampaignRecordInput = {
  campaignId: string;
  campaignName: string;
  platform: string;
  spend: number;
  revenue: number;
  conversions: number;
  rowNumber: number;
};

export type CampaignRecord = CampaignRecordInput & {
  roas: number | null;
  cpa: number | null;
  performanceBand: CampaignPerformanceBand;
};

export type CampaignValidationIssue = {
  rowNumber?: number;
  field?: string;
  code: string;
  message: string;
  severity: CampaignValidationSeverity;
};

export type CampaignImportSummary = {
  id: string;
  source: CampaignImportSource;
  filename: string | null;
  status: CampaignImportStatus;
  isActive: boolean;
  rowCount: number;
  validRowCount: number;
  rejectedRowCount: number;
  createdAt: string;
};

export type CampaignSummary = {
  campaignCount: number;
  totalSpend: number;
  totalRevenue: number;
  overallRoas: number | null;
};

export type CampaignChartItem = {
  campaignId: string;
  campaignName: string;
  revenue: number;
};

export type CampaignDatasetView = {
  import: CampaignImportSummary | null;
  imports: CampaignImportSummary[];
  campaigns: CampaignRecord[];
  summary: CampaignSummary;
  chart: CampaignChartItem[];
  validationIssues: CampaignValidationIssue[];
  rejectedImport?: CampaignImportSummary;
};

export type ParsedCampaignImport = {
  status: CampaignImportStatus;
  rowCount: number;
  validRows: CampaignRecordInput[];
  issues: CampaignValidationIssue[];
};
