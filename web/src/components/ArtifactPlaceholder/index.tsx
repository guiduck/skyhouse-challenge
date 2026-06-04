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

  if (chapter.artifactKind === "thank-you") {
    return (
      <Card className="min-h-56">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{chapter.artifactLabel}</CardTitle>
            <Badge>Closing note</Badge>
          </div>
          <CardDescription>{chapter.summary}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            Thank you for reviewing the project. I designed the experience to make each challenge
            easy to inspect, visually guided, and clear about the engineering decisions behind it.
          </p>
        </CardContent>
      </Card>
    );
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
      <CardContent />
    </Card>
  );
}
