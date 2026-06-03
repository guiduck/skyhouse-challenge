import { describe, expect, it } from "vitest";
import { systemDesignContent, type RequiredTopicId, type SystemDesignOptionId } from "./system-design-content";

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe("systemDesignContent", () => {
  it("defines the three required architecture options", () => {
    const requiredOptionIds: SystemDesignOptionId[] = [
      "direct-ingestion",
      "balanced-production",
      "event-driven-scale"
    ];

    expect(systemDesignContent.options.map((option) => option.id)).toEqual(requiredOptionIds);
    expect(systemDesignContent.optionsDocumentPath).toBe("docs/system-design-options.md");
  });

  it("selects the balanced production option", () => {
    const selectedOptions = systemDesignContent.options.filter((option) => option.selected);

    expect(selectedOptions).toHaveLength(1);
    expect(selectedOptions[0].id).toBe("balanced-production");
    expect(systemDesignContent.selectedOptionId).toBe("balanced-production");
  });

  it("keeps the final answer within the assessment word count", () => {
    const wordCount = countWords(systemDesignContent.finalAnswer);

    expect(wordCount).toBeGreaterThanOrEqual(300);
    expect(wordCount).toBeLessThanOrEqual(500);
  });

  it("covers every required system design topic", () => {
    const requiredTopicIds: RequiredTopicId[] = [
      "stack",
      "failures",
      "retries",
      "duplicates",
      "scaling",
      "database",
      "live-dashboard"
    ];

    expect(systemDesignContent.requiredTopics.map((topic) => topic.id)).toEqual(requiredTopicIds);

    for (const topic of systemDesignContent.requiredTopics) {
      expect(topic.label).toBeTruthy();
      expect(topic.evidence).toBeTruthy();
    }
  });

  it("names SSE and polling fallback for dashboard updates", () => {
    expect(systemDesignContent.finalAnswer).toMatch(/server-sent events/i);
    expect(systemDesignContent.finalAnswer).toMatch(/\bSSE\b/);
    expect(systemDesignContent.finalAnswer).toMatch(/poll/i);
  });

  it("explains a staged path from MVP to production and scale", () => {
    expect(systemDesignContent.evolutionSteps.map((step) => step.title)).toEqual([
      "MVP: small front desk",
      "Production: front desk plus back office",
      "Scale: MMO event world"
    ]);
    expect(systemDesignContent.glossary.map((item) => item.term)).toEqual([
      "Webhook",
      "Queue",
      "Worker",
      "SSE",
      "Event bus"
    ]);
  });
});
