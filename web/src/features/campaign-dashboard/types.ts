export type CampaignImportStatus = "parsed" | "partially_valid" | "rejected";
export type CampaignPerformanceBand = "high" | "watch" | "low" | "unavailable";

export type CampaignImportSummary = {
  id: string;
  source: "seed" | "upload";
  filename: string | null;
  status: CampaignImportStatus;
  isActive: boolean;
  rowCount: number;
  validRowCount: number;
  rejectedRowCount: number;
  createdAt: string;
};

export type CampaignRecord = {
  campaignId: string;
  campaignName: string;
  platform: string;
  spend: number;
  revenue: number;
  conversions: number;
  roas: number | null;
  cpa: number | null;
  performanceBand: CampaignPerformanceBand;
};

export type CampaignValidationIssue = {
  rowNumber?: number;
  field?: string;
  code: string;
  message: string;
  severity: "warning" | "error";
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

export type ApiEnvelope<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: {
        code: string;
        message: string;
      };
    };
