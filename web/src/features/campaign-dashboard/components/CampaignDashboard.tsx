import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCampaignDataset } from "@/hooks/useCampaignDataset";
import { useCampaignUpload } from "@/hooks/useCampaignUpload";
import { formatDate } from "../formatters";
import { CampaignRoasFilter } from "./CampaignRoasFilter";
import { CampaignImportSelector } from "./CampaignImportSelector";
import { CampaignSummaryBar } from "./CampaignSummaryBar";
import { CampaignTable } from "./CampaignTable";
import { CampaignUpload } from "./CampaignUpload";
import { DashboardError } from "./DashboardError";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { RevenueByCampaignChart } from "./RevenueByCampaignChart";
import type { CampaignDatasetView } from "../types";

function parseMinRoas(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return { minRoas: undefined, error: null };

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { minRoas: undefined, error: "Enter a non-negative number." };
  }

  return { minRoas: parsed, error: null };
}

export function CampaignDashboard() {
  const [filterValue, setFilterValue] = useState("");
  const [selectedImportId, setSelectedImportId] = useState("");
  const filter = useMemo(() => parseMinRoas(filterValue), [filterValue]);
  const { data, error, isError, isLoading } = useCampaignDataset(
    filter.error ? undefined : filter.minRoas,
    selectedImportId || undefined
  );
  const {
    data: uploadedDataset,
    error: uploadError,
    isPending: isUploading,
    mutate: uploadCampaign
  } = useCampaignUpload();
  const latestDataset = uploadedDataset ?? data;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data) {
    return <DashboardError error={error} />;
  }

  const dataset = data;
  const hasCampaigns = dataset.campaigns.length > 0;
  const isFilteredEmpty = !hasCampaigns && Boolean(filter.minRoas);
  const importDescription = getImportDescription(dataset);
  const selectedImportValue = selectedImportId || dataset.import?.id || "";

  return (
    <Card className="min-h-72">
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>Campaign performance dashboard</CardTitle>
            <CardDescription>{importDescription}</CardDescription>
          </div>
          {dataset.import && (
            <div className="text-sm text-muted-foreground">
              {dataset.import.validRowCount} accepted / {dataset.import.rowCount} inspected
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <CampaignUpload
          isUploading={isUploading}
          latestDataset={latestDataset}
          uploadError={uploadError}
          onUpload={(file) =>
            uploadCampaign(file, {
              onSuccess: (nextDataset) => {
                setSelectedImportId(nextDataset.rejectedImport?.id ?? nextDataset.import?.id ?? "");
              }
            })
          }
        />
        <CampaignSummaryBar summary={dataset.summary} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <CampaignImportSelector imports={dataset.imports} value={selectedImportValue} onChange={setSelectedImportId} />
          <CampaignRoasFilter value={filterValue} error={filter.error} onChange={setFilterValue} />
        </div>

        {dataset.validationIssues.length > 0 && <ValidationFeedback dataset={dataset} />}

        {hasCampaigns && (
          <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.6fr)]">
            <CampaignTable campaigns={dataset.campaigns} />
            <RevenueByCampaignChart chart={dataset.chart} />
          </div>
        )}

        {!hasCampaigns && <EmptyCampaignState isFilteredEmpty={isFilteredEmpty} />}
      </CardContent>
    </Card>
  );
}

function getImportDescription(dataset: CampaignDatasetView) {
  if (!dataset.import) return "No active dataset";

  const sourceLabel = dataset.import.source === "seed" ? "Seed" : "Uploaded";
  return `${sourceLabel} dataset loaded ${formatDate(dataset.import.createdAt)}`;
}

function ValidationFeedback({ dataset }: { dataset: CampaignDatasetView }) {
  return (
    <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <p className="font-medium">Validation feedback</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {dataset.validationIssues.slice(0, 5).map((issue, index) => {
          const rowPrefix = issue.rowNumber ? `Row ${issue.rowNumber}: ` : "";

          return (
            <li key={`${issue.code}-${issue.rowNumber ?? "file"}-${index}`}>
              {rowPrefix}
              {issue.message}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function EmptyCampaignState({ isFilteredEmpty }: { isFilteredEmpty: boolean }) {
  const message = isFilteredEmpty
    ? "No campaigns match the current ROAS filter."
    : "No accepted campaign rows are available.";

  return <div className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">{message}</div>;
}
