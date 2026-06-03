import type { AssessmentChapter } from "@/types/assessment";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BugHuntPanel } from "@/features/bug-hunt/components/BugHuntPanel";
import { CampaignDashboard } from "@/features/campaign-dashboard/components/CampaignDashboard";
import { CampaignInsightsPanel } from "@/features/campaign-insights/components/CampaignInsightsPanel";
import { SystemDesignPanel } from "@/features/system-design/components/SystemDesignPanel";

type ArtifactPlaceholderProps = {
  chapter: AssessmentChapter;
};

export function ArtifactPlaceholder({ chapter }: ArtifactPlaceholderProps) {
  if (chapter.artifactKind === "campaign-dashboard") {
    return <CampaignDashboard />;
  }

  if (chapter.artifactKind === "campaign-insights") {
    return <CampaignInsightsPanel />;
  }

  if (chapter.artifactKind === "bug-hunt") {
    return <BugHuntPanel />;
  }

  if (chapter.artifactKind === "system-design") {
    return <SystemDesignPanel />;
  }

  return (
    <Card className="min-h-72">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{chapter.artifactLabel}</CardTitle>
          <Badge>{chapter.artifactStatus}</Badge>
        </div>
        <CardDescription>{chapter.summary}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border border-dashed border-border bg-background/60 p-5">
          <p className="text-sm leading-6 text-muted-foreground">
            This S01 shell reserves the chapter surface. The relevant assessment spec will replace
            this placeholder with the working artifact.
          </p>
        </div>
        <div className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
          <strong className="text-foreground">Validation:</strong> {chapter.validationLabel}
        </div>
      </CardContent>
    </Card>
  );
}
