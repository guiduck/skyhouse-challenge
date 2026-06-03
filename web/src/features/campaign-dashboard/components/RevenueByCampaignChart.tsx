import { formatMoney } from "../formatters";
import type { CampaignChartItem } from "../types";

type RevenueByCampaignChartProps = {
  chart: CampaignChartItem[];
};

export function RevenueByCampaignChart({ chart }: RevenueByCampaignChartProps) {
  const maxRevenue = Math.max(...chart.map((item) => item.revenue), 0);

  return (
    <div className="space-y-3" aria-label="Revenue by campaign chart">
      <h3 className="text-base font-semibold text-foreground">Revenue by campaign</h3>
      {chart.map((item) => {
        const width = maxRevenue === 0 ? 0 : Math.max((item.revenue / maxRevenue) * 100, 3);

        return (
          <div key={item.campaignId} className="grid gap-1">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium text-foreground">{item.campaignName}</span>
              <span className="shrink-0 text-muted-foreground">{formatMoney(item.revenue)}</span>
            </div>
            <div className="h-3 rounded-sm bg-muted" role="img" aria-label={`${item.campaignName} revenue ${formatMoney(item.revenue)}`}>
              <div className="h-3 rounded-sm bg-primary" style={{ width: `${width}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
