import { Card, CardContent } from "@/components/ui/card";
import { formatMoney, formatRoas } from "../formatters";
import type { CampaignSummary } from "../types";

type CampaignSummaryBarProps = {
  summary: CampaignSummary;
};

export function CampaignSummaryBar({ summary }: CampaignSummaryBarProps) {
  const items = [
    ["Campaigns", String(summary.campaignCount)],
    ["Total Spend", formatMoney(summary.totalSpend)],
    ["Total Revenue", formatMoney(summary.totalRevenue)],
    ["Overall ROAS", formatRoas(summary.overallRoas)]
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Campaign summary">
      {items.map(([label, value]) => (
        <Card key={label} className="rounded-md shadow-none">
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
