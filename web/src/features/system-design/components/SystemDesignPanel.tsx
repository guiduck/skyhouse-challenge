import {
  Activity,
  CheckCircle2,
  Database,
  GitBranch,
  Inbox,
  Radio,
  RefreshCcw,
  Rocket,
  Route,
  Server,
  ShieldCheck,
  Workflow
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  systemDesignContent,
  type RequiredTopic,
  type RequiredTopicId,
  type SystemDesignOption,
  type SystemDesignOptionId
} from "../system-design-content";

export function SystemDesignPanel() {
  const selectedOption = systemDesignContent.options.find(
    (option) => option.id === systemDesignContent.selectedOptionId
  );

  return (
    <Card className="min-h-72">
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>System Design Final Answer</CardTitle>
              <Badge>Part 4 architecture</Badge>
            </div>
            <CardDescription>
              The selected answer leads, with the architecture alternatives summarized underneath for reviewer context.
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">Balanced option selected</div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <section
          aria-label="Selected final answer"
          className="space-y-3 rounded-md border border-primary/30 bg-background p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Selected</Badge>
            <h2 className="text-lg font-semibold leading-7 text-foreground">
              {selectedOption?.title ?? "Balanced production"}
            </h2>
          </div>
          <div className="space-y-4 text-sm leading-6 text-foreground">
            {systemDesignContent.finalAnswer.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section aria-label="System design solutions" className="space-y-3">
          <div>
            <h2 className="text-base font-semibold leading-6 text-foreground">System Design Solutions</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              A practical path from MVP to production reliability, with a scalable event-bus option if volume grows.
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {systemDesignContent.evolutionSteps.map((step) => (
              <EvolutionStepCard key={step.title} step={step} />
            ))}
          </div>
        </section>

        <section aria-label="Architecture alternatives" className="space-y-3">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-base font-semibold leading-6 text-foreground">Architecture Alternatives</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Full comparison: <span className="text-foreground">{systemDesignContent.optionsDocumentPath}</span>
              </p>
            </div>
            <Badge>3 options compared</Badge>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {systemDesignContent.options.map((option) => (
              <OptionSummary key={option.id} option={option} />
            ))}
          </div>
        </section>

        <section aria-label="Required topic coverage" className="space-y-3">
          <div>
            <h2 className="text-base font-semibold leading-6 text-foreground">Required Topic Coverage</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              The final answer covers the assessment checklist without turning the chapter into a full design doc.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {systemDesignContent.requiredTopics.map((topic) => (
              <TopicCoverageItem key={topic.id} topic={topic} />
            ))}
          </div>
        </section>

        <div className="rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">
          <strong className="text-foreground">Validation:</strong> `system-design-content.test.ts`
          checks option categories, selected answer word count, topic coverage, and SSE/polling
          language; `SystemDesignPanel.test.tsx` checks the reviewer-facing artifact.
        </div>
      </CardContent>
    </Card>
  );
}

function EvolutionStepCard({
  step
}: {
  step: {
    title: string;
    analogy: string;
    explanation: string;
  };
}) {
  const visual = getEvolutionVisual(step.title);
  const Icon = visual.icon;

  return (
    <div className="flex min-h-72 flex-col gap-4 rounded-md border border-border bg-background p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h3 className="text-sm font-semibold leading-6 text-foreground">{step.title}</h3>
          <p className="text-sm leading-6 text-muted-foreground">{step.analogy}</p>
        </div>
      </div>
      <FlowStrip labels={visual.flow} />
      <p className="text-sm leading-6 text-foreground">{step.explanation}</p>
    </div>
  );
}

function TopicCoverageItem({ topic }: { topic: RequiredTopic }) {
  const Icon = topicIcons[topic.id];

  return (
    <div className="flex gap-3 rounded-md border border-border bg-background p-3">
      <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-primary">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div>
        <h3 className="text-sm font-semibold leading-6 text-foreground">{topic.label}</h3>
        <p className="text-sm leading-6 text-muted-foreground">{topic.evidence}</p>
      </div>
    </div>
  );
}

function OptionSummary({ option }: { option: SystemDesignOption }) {
  const visual = optionVisuals[option.id];
  const Icon = visual.icon;

  return (
    <article className="flex min-h-80 flex-col gap-4 rounded-md border border-border bg-background p-4">
      <header className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-primary">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold leading-6 text-foreground">{option.title}</h3>
              {option.selected && <Badge>Selected</Badge>}
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{option.summary}</p>
          </div>
        </div>
        <FlowStrip labels={visual.flow} />
      </header>
      <div className="space-y-2 text-sm leading-6">
        <p>
          <span className="font-semibold text-foreground">Best for: </span>
          <span className="text-muted-foreground">{option.recommendedFor}</span>
        </p>
        <p>
          <span className="font-semibold text-foreground">Rationale: </span>
          <span className="text-muted-foreground">{option.selectionRationale}</span>
        </p>
      </div>
    </article>
  );
}

function FlowStrip({ labels }: { labels: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label="Architecture flow">
      {labels.map((label, index) => (
        <li key={`${label}-${index}`} className="flex items-center gap-2">
          {index > 0 && <Route aria-hidden="true" className="size-3 text-muted-foreground" />}
          <span className="rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function getEvolutionVisual(title: string) {
  if (title.startsWith("MVP")) {
    return {
      icon: Rocket,
      flow: ["Webhook", "Validate", "Postgres", "Dashboard"]
    };
  }

  if (title.startsWith("Production")) {
    return {
      icon: Workflow,
      flow: ["Webhook", "Queue", "Worker", "Rollups", "SSE"]
    };
  }

  return {
    icon: GitBranch,
    flow: ["Webhook", "Event bus", "Streams", "Analytics", "Live UI"]
  };
}

const optionVisuals: Record<SystemDesignOptionId, { icon: typeof Rocket; flow: string[] }> = {
  "direct-ingestion": {
    icon: Inbox,
    flow: ["Webhook", "API", "Postgres", "Polling"]
  },
  "balanced-production": {
    icon: Workflow,
    flow: ["Webhook", "Queue", "Worker", "Rollups", "SSE"]
  },
  "event-driven-scale": {
    icon: GitBranch,
    flow: ["Webhook", "Event bus", "Processors", "Analytics"]
  }
};

const topicIcons: Record<RequiredTopicId, typeof Rocket> = {
  stack: Server,
  failures: ShieldCheck,
  retries: RefreshCcw,
  duplicates: CheckCircle2,
  scaling: Activity,
  database: Database,
  "live-dashboard": Radio
};
