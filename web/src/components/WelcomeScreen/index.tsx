import { ArrowRight, BarChart3 } from "lucide-react";
import { chapters } from "@/data/chapters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type WelcomeScreenProps = {
  onStart: () => void;
};

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-8 px-5 py-10">
      <section className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-end">
        <div className="space-y-5">
          <Badge>SkyHouse Agency technical assessment</Badge>
          <div className="space-y-3">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-normal text-foreground md:text-6xl">
              Welcome, SkyHouse team.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              Thank you for this opportunity. I prepared this experience with care, and I hope you
              enjoy reviewing it as much as I enjoyed building it.
            </p>
          </div>
          <Button onClick={onStart} className="gap-2">
            Start review
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
              Review path
            </CardTitle>
            <CardDescription>Five chapters, one reviewer-friendly flow.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {chapters.map((chapter, index) => (
                <li key={chapter.id} className="flex gap-3 rounded-md border border-border/70 p-3">
                  <span className="text-sm font-medium text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{chapter.title}</p>
                    <p className="text-sm text-muted-foreground">{chapter.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
