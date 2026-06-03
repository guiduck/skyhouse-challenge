import { describe, expect, it, vi } from "vitest";
import {
  CampaignInsightProviderError,
  createOpenAiCampaignInsightProvider,
  extractJsonObject,
  getOpenAiUnavailableReason
} from "./provider.js";

describe("campaign insight provider", () => {
  it("reports unavailable when no API key is configured", () => {
    expect(getOpenAiUnavailableReason(undefined)).toBe("OpenAI insights require OPENAI_API_KEY.");
    expect(getOpenAiUnavailableReason("")).toBe("OpenAI insights require OPENAI_API_KEY.");
    expect(getOpenAiUnavailableReason("key")).toBeNull();
  });

  it("extracts JSON objects from provider text", () => {
    expect(extractJsonObject('{"summary":"ok"}')).toEqual({ summary: "ok" });
    expect(extractJsonObject('Here is the JSON: {"summary":"ok"}')).toEqual({ summary: "ok" });
  });

  it("throws validation errors for invalid provider text", () => {
    expect(() => extractJsonObject("not json")).toThrow(CampaignInsightProviderError);
  });

  it("returns parsed provider output on success", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          output_text: '{"summary":"ok","strongCampaigns":[],"underperformingCampaigns":[],"suggestedAction":"Act."}'
        })
    });
    const provider = createOpenAiCampaignInsightProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl
    });

    await expect(provider.generateInsight("prompt")).resolves.toMatchObject({ summary: "ok" });
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.openai.com/v1/responses",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer test-key" })
      })
    );
  });

  it("classifies provider HTTP failures safely", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: () => Promise.resolve({ error: { message: "rate limit" } })
    });
    const provider = createOpenAiCampaignInsightProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl
    });

    await expect(provider.generateInsight("prompt")).rejects.toMatchObject({
      code: "OPENAI_PROVIDER_ERROR",
      statusCode: 502
    });
  });
});
