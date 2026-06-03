import { describe, expect, it } from "vitest";
import { errorEnvelope, successEnvelope } from "./envelope.js";

describe("API envelopes", () => {
  it("wraps success data with optional metadata", () => {
    expect(successEnvelope({ status: "ok" }, { version: "test" })).toEqual({
      success: true,
      data: { status: "ok" },
      meta: { version: "test" }
    });
  });

  it("wraps reviewer-safe errors", () => {
    expect(errorEnvelope("NOT_FOUND", "Route not found")).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route not found"
      }
    });
  });
});
