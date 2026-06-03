import { describe, expect, it } from "vitest";
import { bugFixes } from "./bug-fixes";

describe("bugFixes", () => {
  it("defines exactly the five documented bug fixes", () => {
    expect(bugFixes).toHaveLength(5);
    expect(bugFixes.map((bug) => bug.bugNumber)).toEqual([1, 2, 3, 4, 5]);
  });

  it("includes every reviewer-facing explanation field", () => {
    for (const bug of bugFixes) {
      expect(bug.title).toBeTruthy();
      expect(bug.symptom).toBeTruthy();
      expect(bug.rootCause).toBeTruthy();
      expect(bug.fix).toBeTruthy();
      expect(bug.beforeCode).toBeTruthy();
      expect(bug.afterCode).toBeTruthy();
      expect(bug.beforeCode).not.toEqual(bug.afterCode);
      expect(bug.validationEvidence).toMatch(/Vitest/i);
    }
  });
});
