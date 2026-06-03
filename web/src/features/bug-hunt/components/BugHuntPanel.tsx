import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { bugFixes, type BugFixCard } from "../bug-fixes";

export function BugHuntPanel() {
  return (
    <Card className="min-h-72">
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Bug Hunt Fixes</CardTitle>
              <Badge>Part 3 debugging</Badge>
            </div>
            <CardDescription>
              Original fixture preserved in `references/bug-hunt`; corrected behavior is proven by five focused API tests.
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">5 bugs fixed, 5 tests documented</div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">
          The saved CommonJS file is the assessment source. The TypeScript module in `api/src/bug-hunt`
          isolates the fixes so the production campaign dashboard and OpenAI insights routes stay unchanged.
        </div>

        <div className="grid gap-3 lg:grid-cols-2" aria-label="Bug fix cards">
          {bugFixes.map((bug) => (
            <BugFixCardView key={bug.bugNumber} bug={bug} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function BugFixCardView({ bug }: { bug: BugFixCard }) {
  return (
    <article className="flex min-h-80 flex-col gap-4 rounded-md border border-border bg-background p-4">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Bug {bug.bugNumber}</Badge>
          <h3 className="text-base font-semibold leading-6 text-foreground">{bug.title}</h3>
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-2" aria-label={`Bug ${bug.bugNumber} code comparison`}>
        <CodeSnippet label="Before" code={bug.beforeCode} tone="before" />
        <CodeSnippet label="After" code={bug.afterCode} tone="after" />
      </div>

      <dl className="grid gap-3 text-sm">
        <BugFixField label="Symptom" value={bug.symptom} />
        <BugFixField label="Root cause" value={bug.rootCause} />
        <BugFixField label="Fix" value={bug.fix} />
        <BugFixField label="Validation evidence" value={bug.validationEvidence} />
      </dl>
    </article>
  );
}

function BugFixField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">{label}</dt>
      <dd className="leading-6 text-foreground">{value}</dd>
    </div>
  );
}

function CodeSnippet({ label, code, tone }: { label: string; code: string; tone: "before" | "after" }) {
  const toneClass = tone === "before" ? "border-destructive/40" : "border-primary/40";

  return (
    <figure className={`overflow-hidden rounded-md border bg-muted/40 ${toneClass}`}>
      <figcaption className="border-b border-border px-3 py-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
        {label}
      </figcaption>
      <pre className="overflow-x-auto p-3 text-xs leading-5 text-foreground">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
