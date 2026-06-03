import { Badge } from "@/components/ui/badge";

type CampaignInsightsUnavailableProps = {
  reason: string;
};

export function CampaignInsightsUnavailable({ reason }: CampaignInsightsUnavailableProps) {
  return (
    <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-medium">OpenAI insights unavailable</p>
        <Badge>no key</Badge>
      </div>
      <p className="mt-2 leading-6">{reason}</p>
    </div>
  );
}
