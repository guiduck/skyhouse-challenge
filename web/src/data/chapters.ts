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
    summary: "Selected campaign datasets can be sent to the API for structured OpenAI insights.",
    artifactLabel: "Campaign Insights",
    artifactStatus: "ready",
    artifactKind: "campaign-insights",
    validationLabel: "Validation: mocked OpenAI, Zod response schema, no-key/provider/validation states",
    dialogue: [
      {
        speaker: "Guide",
        text: "Part 2 uses the selected stored CSV as the input for OpenAI-backed campaign insights."
      },
      {
        speaker: "Engineer",
        text: "The API builds the prompt, keeps the OpenAI key in environment config, and treats a missing key as a visible unavailable state."
      },
      {
        speaker: "Engineer",
        text: "Model output is validated with Zod before the frontend turns the summary, campaign callouts, and suggested action into UI."
      }
    ]
  },
  {
    id: "part-3-bug-hunt",
    title: "Part 3 - Bug Hunt",
    assessmentPart: "part-3",
    summary: "Each intentional Express bug is fixed and explained with validation evidence.",
    artifactLabel: "Bug Hunt Fixes",
    artifactStatus: "ready",
    artifactKind: "bug-hunt",
    validationLabel: "Validation: five Vitest cases for middleware, ROAS, safe errors, filtering, and summary aggregation",
    dialogue: [
      {
        speaker: "Guide",
        text: "Part 3 starts from the provided Express fixture and keeps that original file preserved for review."
      },
      {
        speaker: "Engineer",
        text: "The corrected TypeScript module isolates the five fixes from the production campaign dashboard and insights routes."
      },
      {
        speaker: "Engineer",
        text: "Each card names the symptom, root cause, fix, and the Vitest case that proves the behavior."
      }
    ]
  },
  {
    id: "part-4-system-design",
    title: "Part 4 - System Design",
    assessmentPart: "part-4",
    summary: "Architecture options are compared before presenting the selected written answer.",
    artifactLabel: "System Design Final Answer",
    artifactStatus: "ready",
    artifactKind: "system-design",
    validationLabel: "Validation: options markdown, word count, topic coverage, and Part 4 UI tests",
    dialogue: [
      {
        speaker: "Guide",
        text: "Part 4 starts with the architecture tradeoffs in Markdown, then presents the selected answer directly in the chapter."
      },
      {
        speaker: "Engineer",
        text: "The chosen design is the balanced production option: Express receivers, a durable queue, PostgreSQL rollups, and SSE with polling fallback."
      },
      {
        speaker: "Engineer",
        text: "The artifact keeps the final answer first, then shows the alternatives and validation coverage for quick review."
      }
    ]
  },
  {
    id: "final-submission",
    title: "Thank You",
    assessmentPart: "final",
    summary:
      "Thank you for the opportunity. I focused on making each challenge easy to review, pleasant to navigate, and clear about the engineering decisions behind it.",
    artifactLabel: "Thank you for the opportunity",
    artifactStatus: "ready",
    artifactKind: "thank-you",
    validationLabel: "Final polish will collect setup commands, validation evidence, limitations, and submission notes",
    dialogue: [
      {
        speaker: "Guide",
        text: "Thank you for the challenge and the opportunity. I wanted the review experience to feel thoughtful, visual, and easy to follow from one exercise to the next."
      },
      {
        speaker: "Engineer",
        text: "The goal was not only to solve each part, but to make the solution comfortable for the SkyHouse team to inspect: clear artifacts, visible evidence, and a friendly path through the work."
      },
      {
        speaker: "Guide",
        text: "Have a great weekend, and thank you for taking the time to review the project."
      }
    ]
  }
];

export const firstChapterId = chapters[0].id;

export function findChapter(chapterId: string | null) {
  return chapters.find((chapter) => chapter.id === chapterId) ?? null;
}
