import type { AssessmentChapter } from "@/types/assessment";
import { ArtifactPlaceholder } from "@/components/ArtifactPlaceholder";
import { ChapterNavigation } from "@/components/ChapterNavigation";
import { DialoguePanel } from "@/components/DialoguePanel";

type ChapterShellProps = {
  chapters: AssessmentChapter[];
  activeChapter: AssessmentChapter;
  onSelectChapter: (chapterId: string) => void;
};

export function ChapterShell({ chapters, activeChapter, onSelectChapter }: ChapterShellProps) {
  const activeChapterIndex = chapters.findIndex((chapter) => chapter.id === activeChapter.id);
  const activeIndex = activeChapterIndex + 1;
  const nextChapter = chapters[activeChapterIndex + 1];

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-5 px-5 py-6">
      <header className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Chapter {activeIndex} of {chapters.length}
          </p>
          <h1 className="text-3xl font-semibold tracking-normal text-foreground">{activeChapter.title}</h1>
        </div>
        <ChapterNavigation chapters={chapters} activeChapterId={activeChapter.id} onSelectChapter={onSelectChapter} />
      </header>
      <section className="flex flex-1 flex-col gap-5">
        <ArtifactPlaceholder chapter={activeChapter} />
        <DialoguePanel
          dialogue={activeChapter.dialogue}
          nextChapterTitle={nextChapter?.title}
          onSelectNextChapter={nextChapter ? () => onSelectChapter(nextChapter.id) : undefined}
        />
      </section>
    </main>
  );
}
