import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDecimal, formatMoney, formatRoas, getBandClassName, getBandLabel } from "../formatters";
import type { CampaignRecord } from "../types";

type CampaignTableProps = {
  campaigns: CampaignRecord[];
};

export function CampaignTable({ campaigns }: CampaignTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <caption className="sr-only">Campaign performance table</caption>
        <thead className="bg-muted/70 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-3 py-3 font-medium">Campaign</th>
            <th className="px-3 py-3 font-medium">Platform</th>
            <th className="px-3 py-3 font-medium">Spend</th>
            <th className="px-3 py-3 font-medium">Revenue</th>
            <th className="px-3 py-3 font-medium">Conversions</th>
            <th className="px-3 py-3 font-medium">ROAS</th>
            <th className="px-3 py-3 font-medium">CPA</th>
            <th className="px-3 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((campaign) => (
            <tr key={campaign.campaignId} className="border-t border-border">
              <td className="max-w-[240px] px-3 py-3 font-medium text-foreground">{campaign.campaignName}</td>
              <td className="px-3 py-3 text-muted-foreground">{campaign.platform}</td>
              <td className="px-3 py-3">{formatMoney(campaign.spend)}</td>
              <td className="px-3 py-3">{formatMoney(campaign.revenue)}</td>
              <td className="px-3 py-3">{campaign.conversions}</td>
              <td className="px-3 py-3">{formatRoas(campaign.roas)}</td>
              <td className="px-3 py-3">{formatDecimal(campaign.cpa)}</td>
              <td className="px-3 py-3">
                <Badge className={cn("border", getBandClassName(campaign.performanceBand))}>
                  {getBandLabel(campaign.performanceBand)}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
