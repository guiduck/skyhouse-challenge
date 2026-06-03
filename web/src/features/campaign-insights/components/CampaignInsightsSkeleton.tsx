import { Skeleton } from "@/components/ui/skeleton";

export function CampaignInsightsSkeleton() {
  return (
    <div className="space-y-4" aria-label="campaign insights loading">
      <Skeleton className="h-32 w-full" />
      <div className="grid gap-3 lg:grid-cols-3">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}
