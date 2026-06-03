import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { systemDesignContent, type SystemDesignOption, type RequiredTopic } from "../system-design-content";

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

        <section aria-label="Evolution path" className="space-y-3">
          <div>
            <h2 className="text-base font-semibold leading-6 text-foreground">How I Would Evolve It</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Start small enough to ship, then add stronger reliability when the project size asks for it.
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {systemDesignContent.evolutionSteps.map((step) => (
              <div key={step.title} className="rounded-md border border-border bg-background p-4">
                <h3 className="text-sm font-semibold leading-6 text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.analogy}</p>
                <p className="mt-2 text-sm leading-6 text-foreground">{step.explanation}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Simple term explanations" className="space-y-3">
          <div>
            <h2 className="text-base font-semibold leading-6 text-foreground">Plain-English Terms</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Short definitions for the architecture words used in the answer.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {systemDesignContent.glossary.map((item) => (
              <div key={item.term} className="rounded-md border border-border bg-background p-3">
                <h3 className="text-sm font-semibold leading-6 text-foreground">{item.term}</h3>
                <p className="text-sm leading-6 text-muted-foreground">{item.explanation}</p>
              </div>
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

        <div className="rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">
          <strong className="text-foreground">Validation:</strong> `system-design-content.test.ts`
          checks option categories, selected answer word count, topic coverage, and SSE/polling
          language; `SystemDesignPanel.test.tsx` checks the reviewer-facing artifact.
        </div>
      </CardContent>
    </Card>
  );
}

function TopicCoverageItem({ topic }: { topic: RequiredTopic }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <h3 className="text-sm font-semibold leading-6 text-foreground">{topic.label}</h3>
      <p className="text-sm leading-6 text-muted-foreground">{topic.evidence}</p>
    </div>
  );
}

function OptionSummary({ option }: { option: SystemDesignOption }) {
  return (
    <article className="flex min-h-64 flex-col gap-3 rounded-md border border-border bg-background p-4">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold leading-6 text-foreground">{option.title}</h3>
          {option.selected && <Badge>Selected</Badge>}
        </div>
        <p className="text-sm leading-6 text-muted-foreground">{option.summary}</p>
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
