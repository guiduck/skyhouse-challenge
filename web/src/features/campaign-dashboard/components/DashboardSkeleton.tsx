import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  const summaryItems = ["campaigns", "spend", "revenue", "roas"];
  const tableColumns = ["campaign", "platform", "spend", "revenue", "conversions", "roas", "cpa", "status"];
  const chartRows = ["primary", "secondary", "tertiary"];

  return (
    <Card className="min-h-72" aria-label="Campaign dashboard loading">
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <Skeleton height={24} width={300} />
            <Skeleton height={16} width={240} />
          </div>
          <Skeleton height={18} width={150} className="lg:mt-1" />
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-md border border-border bg-muted/30 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <Skeleton height={16} width={150} />
              <div className="flex items-center gap-3">
                <Skeleton height={36} width={96} />
                <Skeleton height={16} width={110} />
              </div>
            </div>
            <Skeleton height={40} width={130} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Campaign summary loading">
          {summaryItems.map((item) => (
            <Card key={item} className="rounded-md shadow-none">
              <CardContent className="p-4">
                <Skeleton height={14} width={92} />
                <Skeleton className="mt-2" height={32} width={78} />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <Skeleton height={16} width={84} />
            <Skeleton height={40} width={320} />
          </div>
          <div className="space-y-2">
            <Skeleton height={16} width={112} />
            <Skeleton height={40} width={128} />
          </div>
        </div>

        <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.6fr)]">
          <div className="overflow-hidden rounded-md border border-border">
            <div className="grid min-w-[760px] grid-cols-8 bg-muted/70">
              {tableColumns.map((column) => (
                <div key={column} className="px-3 py-3">
                  <Skeleton height={12} width="80%" />
                </div>
              ))}
            </div>
            <div className="grid min-w-[760px] grid-cols-8 border-t border-border">
              {tableColumns.map((column) => (
                <div key={column} className="px-3 py-3">
                  <Skeleton height={18} width="72%" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Skeleton height={20} width={180} />
            {chartRows.map((row, index) => (
              <div key={row} className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton height={16} width={index === 0 ? 150 : 120} />
                  <Skeleton height={16} width={64} />
                </div>
                <Skeleton height={12} width="100%" radius={2} />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
