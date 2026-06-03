import type { AssessmentChapter } from "@/types/assessment";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChapterNavigationProps = {
  chapters: AssessmentChapter[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
};

export function ChapterNavigation({ chapters, activeChapterId, onSelectChapter }: ChapterNavigationProps) {
  return (
    <nav aria-label="Assessment chapters" className="flex gap-2 overflow-x-auto pb-1">
      {chapters.map((chapter, index) => {
        const active = chapter.id === activeChapterId;
        return (
          <Button
            key={chapter.id}
            variant={active ? "default" : "secondary"}
            className={cn("h-auto min-w-44 justify-start whitespace-normal px-3 py-3 text-left", active && "ring-2 ring-ring")}
            aria-current={active ? "page" : undefined}
            onClick={() => onSelectChapter(chapter.id)}
          >
            <span className="mr-2 text-xs opacity-80">{index + 1}</span>
            {chapter.title}
          </Button>
        );
      })}
    </nav>
  );
}
