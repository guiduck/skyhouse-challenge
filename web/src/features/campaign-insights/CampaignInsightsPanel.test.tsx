import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CampaignInsightsPanel } from "./components/CampaignInsightsPanel";
import type { CampaignDatasetView } from "@/features/campaign-dashboard/types";

const dataset: CampaignDatasetView = {
  import: {
    id: "import-1",
    source: "seed",
    filename: null,
    status: "parsed",
    isActive: true,
    rowCount: 2,
    validRowCount: 2,
    rejectedRowCount: 0,
    createdAt: "2026-06-03T00:00:00.000Z"
  },
  imports: [
    {
      id: "import-1",
      source: "seed",
      filename: null,
      status: "parsed",
      isActive: true,
      rowCount: 2,
      validRowCount: 2,
      rejectedRowCount: 0,
      createdAt: "2026-06-03T00:00:00.000Z"
    }
  ],
  campaigns: [
    {
      campaignId: "C001",
      campaignName: "Search",
      platform: "Google",
      spend: 100,
      revenue: 500,
      conversions: 25,
      roas: 5,
      cpa: 4,
      performanceBand: "high"
    }
  ],
  summary: {
    campaignCount: 1,
    totalSpend: 100,
    totalRevenue: 500,
    overallRoas: 5
  },
  chart: [{ campaignId: "C001", campaignName: "Search", revenue: 500 }],
  validationIssues: []
};

const unselectedDataset: CampaignDatasetView = {
  ...dataset,
  import: null,
  campaigns: [],
  summary: {
    campaignCount: 0,
    totalSpend: 0,
    totalRevenue: 0,
    overallRoas: null
  },
  chart: []
};

function renderPanel() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <CampaignInsightsPanel />
    </QueryClientProvider>
  );
}

function mockFetchFor({ datasetResponse = dataset, insightResponse }: { datasetResponse?: CampaignDatasetView; insightResponse?: unknown }) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return Promise.resolve({
          json: async () =>
            insightResponse ?? {
              success: true,
              data: {
                status: "unavailable",
                reason: "OpenAI insights require OPENAI_API_KEY.",
                import: dataset.import
              }
            }
        });
      }

      return Promise.resolve({
        json: async () => ({ success: true, data: datasetResponse })
      });
    })
  );
}

beforeEach(() => {
  mockFetchFor({});
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CampaignInsightsPanel", () => {
  it("renders a loading skeleton while loading datasets", () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => undefined)));

    renderPanel();

    expect(screen.getByLabelText(/campaign insights loading/i)).toBeInTheDocument();
  });

  it("shows no selected dataset state before generation", async () => {
    mockFetchFor({ datasetResponse: unselectedDataset });

    renderPanel();

    expect(await screen.findByText(/select a stored csv before generating/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /generate insights/i })).toBeDisabled();
  });

  it("posts selected imports and renders unavailable no-key state", async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(await screen.findByRole("button", { name: /generate insights/i }));

    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("/campaigns/insights"),
        expect.objectContaining({ body: JSON.stringify({ importId: "import-1" }) })
      )
    );
    expect(await screen.findByText(/openai insights unavailable/i)).toBeInTheDocument();
  });

  it("renders provider error states", async () => {
    const user = userEvent.setup();
    mockFetchFor({
      insightResponse: {
        success: false,
        error: {
          code: "OPENAI_PROVIDER_ERROR",
          message: "OpenAI could not generate insights right now."
        }
      }
    });

    renderPanel();
    await user.click(await screen.findByRole("button", { name: /generate insights/i }));

    expect(await screen.findByText(/openai provider error/i)).toBeInTheDocument();
    expect(screen.getByText(/could not generate insights/i)).toBeInTheDocument();
  });

  it("renders ready summaries and structured callouts", async () => {
    const user = userEvent.setup();
    mockFetchFor({
      insightResponse: {
        success: true,
        data: {
          status: "ready",
          import: dataset.import,
          summary: "C001 is strongest. Keep testing into Search.",
          strongCampaigns: [{ campaignId: "C001", campaignName: "Search", reason: "Highest ROAS." }],
          underperformingCampaigns: [],
          suggestedAction: "Shift a small test budget toward Search."
        }
      }
    });

    renderPanel();
    await user.click(await screen.findByRole("button", { name: /generate insights/i }));

    expect(await screen.findByText(/plain-english summary/i)).toBeInTheDocument();
    expect(screen.getByText(/C001 is strongest/i)).toBeInTheDocument();
    expect(screen.getByText(/strong campaigns/i)).toBeInTheDocument();
    expect(screen.getByText(/shift a small test budget/i)).toBeInTheDocument();
  });
});
