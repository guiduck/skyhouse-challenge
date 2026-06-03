import { useEffect, useMemo, useState } from "react";
import type { DialogueBeat } from "@/types/assessment";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DialoguePanelProps = {
  dialogue: DialogueBeat[];
  nextChapterTitle?: string;
  onSelectNextChapter?: () => void;
};

export function DialoguePanel({ dialogue, nextChapterTitle, onSelectNextChapter }: DialoguePanelProps) {
  const [index, setIndex] = useState(0);
  const [visibleText, setVisibleText] = useState("");
  const activeBeat = useMemo(() => dialogue[index] ?? null, [dialogue, index]);
  const isLastBeat = index === dialogue.length - 1;

  useEffect(() => {
    setIndex(0);
  }, [dialogue]);

  useEffect(() => {
    if (!activeBeat) {
      setVisibleText("");
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setVisibleText(activeBeat.text);
      return;
    }

    setVisibleText("");
    let characterIndex = 0;
    const timer = window.setInterval(() => {
      characterIndex += 1;
      setVisibleText(activeBeat.text.slice(0, characterIndex));

      if (characterIndex >= activeBeat.text.length) {
        window.clearInterval(timer);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [activeBeat]);

  if (!activeBeat) {
    return (
      <Card aria-label="Dialogue">
        <CardContent className="p-5 text-sm text-muted-foreground">No dialogue beats yet.</CardContent>
      </Card>
    );
  }

  return (
    <Card aria-label="Dialogue" className="rounded-md border-primary/30 bg-card/95 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-primary">{activeBeat.speaker}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="min-h-16 text-base leading-7 text-foreground" aria-live="polite">
          {visibleText}
          {visibleText.length < activeBeat.text.length ? <span aria-hidden="true">|</span> : null}
        </p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            Beat {index + 1} of {dialogue.length}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
              Previous
            </Button>
            {isLastBeat ? (
              <Button
                onClick={onSelectNextChapter}
                disabled={!onSelectNextChapter}
                aria-label={nextChapterTitle ? "Next exercise" : "No next exercise"}
                title={nextChapterTitle ? `Go to ${nextChapterTitle}` : undefined}
              >
                {nextChapterTitle ? "Next exercise" : "Finished"}
              </Button>
            ) : (
              <Button onClick={() => setIndex((value) => Math.min(dialogue.length - 1, value + 1))}>Next</Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
