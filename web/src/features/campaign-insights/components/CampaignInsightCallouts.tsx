import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CampaignInsightReady, CampaignInsightReference } from "../types";

type CampaignInsightCalloutsProps = {
  insight: CampaignInsightReady;
};

export function CampaignInsightCallouts({ insight }: CampaignInsightCalloutsProps) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <CalloutCard title="Strong campaigns" items={insight.strongCampaigns} emptyText="No strong campaign called out." />
      <CalloutCard
        title="Needs attention"
        items={insight.underperformingCampaigns}
        emptyText="No underperforming campaign called out."
      />
      <Card className="flex h-40 flex-col overflow-hidden">
        <CardHeader className="shrink-0 px-4 pb-2 pt-4">
          <CardTitle className="text-base">Suggested action</CardTitle>
        </CardHeader>
        <CardContent className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <p className="text-sm leading-6 text-muted-foreground">{insight.suggestedAction}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function CalloutCard({ title, items, emptyText }: { title: string; items: CampaignInsightReference[]; emptyText: string }) {
  return (
    <Card className="flex h-40 flex-col overflow-hidden">
      <CardHeader className="shrink-0 px-4 pb-2 pt-4">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {items.length > 0 && (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={`${title}-${item.campaignId}`} className="text-sm">
                <p className="font-medium text-foreground">
                  {item.campaignId} - {item.campaignName}
                </p>
                <p className="mt-1 leading-6 text-muted-foreground">{item.reason}</p>
              </li>
            ))}
          </ul>
        )}
        {items.length === 0 && <p className="text-sm text-muted-foreground">{emptyText}</p>}
      </CardContent>
    </Card>
  );
}
