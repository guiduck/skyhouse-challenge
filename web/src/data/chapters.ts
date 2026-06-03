import type { AssessmentChapter } from "@/types/assessment";

export const chapters: AssessmentChapter[] = [
  {
    id: "part-1-dashboard",
    title: "Part 1 - Campaign Dashboard",
    assessmentPart: "part-1",
    summary: "Seeded and uploaded CSV campaign data become a professional dashboard.",
    artifactLabel: "Campaign performance dashboard",
    artifactStatus: "ready",
    artifactKind: "campaign-dashboard",
    validationLabel: "Validation: parsing, metrics, summary, filter, table, chart, upload states",
    dialogue: [
      {
        speaker: "Guide",
        text: "The first artifact starts from the provided campaign CSV so the dashboard is useful immediately."
      },
      {
        speaker: "Engineer",
        text: "The backend parses and validates CSV rows, persists imports, and calculates ROAS, CPA, totals, filters, and performance bands."
      },
      {
        speaker: "Engineer",
        text: "Zero-divisor cases render as unavailable rather than crashing or pretending infinity is useful."
      }
    ]
  },
  {
    id: "part-2-api-integration",
    title: "Part 2 - OpenAI Campaign Insights",
    assessmentPart: "part-2",
    summary: "The dashboard will request structured OpenAI insights from the backend.",
    artifactLabel: "Insights panel placeholder",
    artifactStatus: "placeholder",
    validationLabel: "Future validation: mocked OpenAI, Zod response schema, loading/error states",
    dialogue: [
      {
        speaker: "Guide",
        text: "We chose the OpenAI API option to summarize campaign performance in plain English."
      },
      {
        speaker: "Engineer",
        text: "The backend will validate structured insight JSON before the frontend turns it into callouts."
      }
    ]
  },
  {
    id: "part-3-bug-hunt",
    title: "Part 3 - Bug Hunt",
    assessmentPart: "part-3",
    summary: "Each intentional Express bug will be fixed and explained clearly.",
    artifactLabel: "Bug explanation cards placeholder",
    artifactStatus: "placeholder",
    validationLabel: "Future validation: five fixes with current, expected, and corrected behavior",
    dialogue: [
      {
        speaker: "Guide",
        text: "This chapter will show not only what changed, but why each bug matters."
      }
    ]
  },
  {
    id: "part-4-system-design",
    title: "Part 4 - System Design",
    assessmentPart: "part-4",
    summary: "Architecture options will be compared before selecting the final written answer.",
    artifactLabel: "System design options placeholder",
    artifactStatus: "placeholder",
    validationLabel: "Future validation: options markdown plus selected 300-500 word response",
    dialogue: [
      {
        speaker: "Guide",
        text: "We will compare simple, balanced, and event-driven designs before choosing the final answer."
      }
    ]
  },
  {
    id: "final-submission",
    title: "Final Submission",
    assessmentPart: "final",
    summary: "The last chapter will collect setup, validation, limitations, and submission notes.",
    artifactLabel: "Submission checklist placeholder",
    artifactStatus: "placeholder",
    validationLabel: "Future validation: complete run instructions and evidence",
    dialogue: [
      {
        speaker: "Guide",
        text: "The final pass should make the reviewer's path boring in the best possible way: run, inspect, verify."
      }
    ]
  }
];

export const firstChapterId = chapters[0].id;

export function findChapter(chapterId: string | null) {
  return chapters.find((chapter) => chapter.id === chapterId) ?? null;
}
