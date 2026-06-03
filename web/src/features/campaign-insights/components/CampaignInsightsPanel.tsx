import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignImportSelector } from "@/features/campaign-dashboard/components/CampaignImportSelector";
import { formatDate } from "@/features/campaign-dashboard/formatters";
import type { CampaignImportSummary } from "@/features/campaign-dashboard/types";
import { useCampaignDataset } from "@/hooks/useCampaignDataset";
import { useCampaignInsights } from "@/hooks/useCampaignInsights";
import { CampaignInsightCallouts } from "./CampaignInsightCallouts";
import { CampaignInsightsError } from "./CampaignInsightsError";
import { CampaignInsightsSkeleton } from "./CampaignInsightsSkeleton";
import { CampaignInsightsUnavailable } from "./CampaignInsightsUnavailable";

export function CampaignInsightsPanel() {
  const [selectedImportId, setSelectedImportId] = useState("");
  const { data, error, isError, isLoading } = useCampaignDataset(undefined, selectedImportId || undefined);
  const {
    data: insight,
    error: insightError,
    isError: isInsightError,
    isPending,
    mutate: generateInsight,
    reset
  } = useCampaignInsights();
  const selectedImportValue = selectedImportId || data?.import?.id || "";
  const canGenerate = Boolean(data?.import && data.campaigns.length > 0);
  const importDescription = useMemo(() => getImportDescription(data?.import), [data?.import]);

  if (isLoading) {
    return (
      <Card className="min-h-72">
        <CardHeader>
          <CardTitle>Campaign Insights</CardTitle>
          <CardDescription>Loading stored campaign datasets.</CardDescription>
        </CardHeader>
        <CardContent>
          <CampaignInsightsSkeleton />
        </CardContent>
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card className="min-h-72">
        <CardHeader>
          <CardTitle>Campaign Insights</CardTitle>
          <CardDescription>Selected campaign data could not be loaded.</CardDescription>
        </CardHeader>
        <CardContent>
          <CampaignInsightsError error={error} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="min-h-72">
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Campaign Insights</CardTitle>
              <Badge>Part 2 API integration</Badge>
            </div>
            <CardDescription>{importDescription}</CardDescription>
          </div>
          {data.import && (
            <div className="text-sm text-muted-foreground">
              {data.import.validRowCount} accepted rows analyzed as a full import
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <CampaignImportSelector
            imports={data.imports}
            value={selectedImportValue}
            onChange={(value) => {
              setSelectedImportId(value);
              reset();
            }}
          />
          <Button disabled={!canGenerate || isPending} onClick={() => generateInsight(selectedImportValue)}>
            {isPending ? "Generating..." : "Generate insights"}
          </Button>
        </div>

        <div className="rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">
          Insights use every accepted campaign row in the selected stored CSV. The dashboard minimum
          ROAS filter does not narrow the AI input.
        </div>

        {!data.import && <InsightEmptyState message="Select a stored CSV before generating campaign insights." />}
        {data.import && data.campaigns.length === 0 && (
          <InsightEmptyState message="The selected import has no accepted campaign rows to analyze." />
        )}
        {isPending && <CampaignInsightsSkeleton />}
        {isInsightError && <CampaignInsightsError error={insightError} />}
        {insight?.status === "unavailable" && <CampaignInsightsUnavailable reason={insight.reason} />}
        {insight?.status === "ready" && (
          <div className="space-y-4">
            <div className="scrollbar-none h-32 overflow-y-auto rounded-md border border-border p-4">
              <p className="text-sm font-medium text-foreground">Plain-English summary</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.summary}</p>
            </div>
            <CampaignInsightCallouts insight={insight} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getImportDescription(selectedImport: CampaignImportSummary | null | undefined) {
  if (!selectedImport) return "No selected campaign dataset";

  const source = selectedImport.source === "seed" ? "Seed" : "Uploaded";
  return `${source} dataset loaded ${formatDate(selectedImport.createdAt)}`;
}

function InsightEmptyState({ message }: { message: string }) {
  return <div className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">{message}</div>;
}
