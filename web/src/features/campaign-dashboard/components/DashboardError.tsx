import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type DashboardErrorProps = {
  error?: unknown;
};

export function DashboardError({ error }: DashboardErrorProps) {
  const message = error instanceof Error ? error.message : "The dashboard API returned an error.";

  return (
    <Card className="min-h-72">
      <CardHeader>
        <CardTitle>Campaign dashboard</CardTitle>
        <CardDescription>Seed data could not be loaded.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          {message}
        </div>
      </CardContent>
    </Card>
  );
}
