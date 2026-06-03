import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCampaignInsights } from "./useCampaignInsights";
import { ApiClientError } from "@/features/campaign-insights/types";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      json: async () => ({
        success: true,
        data: {
          status: "unavailable",
          reason: "OpenAI insights require OPENAI_API_KEY.",
          import: {
            id: "00000000-0000-4000-8000-000000000001",
            source: "seed",
            filename: null,
            status: "parsed",
            validRowCount: 5,
            createdAt: "2026-06-03T00:00:00.000Z"
          }
        }
      })
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useCampaignInsights", () => {
  it("posts the selected import id and preserves unavailable success data", async () => {
    const { result } = renderHook(() => useCampaignInsights(), { wrapper: createWrapper() });

    result.current.mutate("00000000-0000-4000-8000-000000000001");

    await waitFor(() => expect(result.current.data?.status).toBe("unavailable"));
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/campaigns/insights"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ importId: "00000000-0000-4000-8000-000000000001" })
      })
    );
  });

  it("keeps API error codes for UI state mapping", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({
        success: false,
        error: {
          code: "OPENAI_RESPONSE_INVALID",
          message: "OpenAI returned an invalid insight response."
        }
      })
    } as Response);
    const { result } = renderHook(() => useCampaignInsights(), { wrapper: createWrapper() });

    result.current.mutate("00000000-0000-4000-8000-000000000001");

    await waitFor(() => expect(result.current.error).toBeInstanceOf(ApiClientError));
    expect(result.current.error).toMatchObject({ code: "OPENAI_RESPONSE_INVALID" });
  });
});
