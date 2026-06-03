import { useCallback, useMemo, useState } from "react";
import { ChapterShell } from "@/components/ChapterShell";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { chapters, findChapter, firstChapterId } from "@/data/chapters";

function getInitialChapterId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("chapter");
}

function writeChapterUrl(chapterId: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("chapter", chapterId);
  window.history.pushState({}, "", url);
}

export function App() {
  const initialChapter = useMemo(() => findChapter(getInitialChapterId()), []);
  const [started, setStarted] = useState(Boolean(initialChapter));
  const [activeChapterId, setActiveChapterId] = useState(initialChapter?.id ?? firstChapterId);
  const activeChapter = findChapter(activeChapterId) ?? chapters[0];

  const selectChapter = useCallback((chapterId: string) => {
    const nextChapter = findChapter(chapterId) ?? chapters[0];
    setStarted(true);
    setActiveChapterId(nextChapter.id);
    writeChapterUrl(nextChapter.id);
  }, []);

  if (!started) {
    return <WelcomeScreen onStart={() => selectChapter(firstChapterId)} />;
  }

  return <ChapterShell chapters={chapters} activeChapter={activeChapter} onSelectChapter={selectChapter} />;
}
