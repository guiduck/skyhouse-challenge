import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CampaignDashboard } from "./components/CampaignDashboard";
import type { CampaignDatasetView } from "./types";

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
    },
    {
      id: "import-2",
      source: "upload",
      filename: "uploaded.csv",
      status: "parsed",
      isActive: false,
      rowCount: 1,
      validRowCount: 1,
      rejectedRowCount: 0,
      createdAt: "2026-06-03T01:00:00.000Z"
    }
  ],
  campaigns: [
    {
      campaignId: "C001",
      campaignName: "Search",
      platform: "Google",
      spend: 100,
      revenue: 400,
      conversions: 10,
      roas: 4,
      cpa: 10,
      performanceBand: "high"
    },
    {
      campaignId: "C002",
      campaignName: "Retargeting",
      platform: "Facebook",
      spend: 0,
      revenue: 50,
      conversions: 5,
      roas: null,
      cpa: 0,
      performanceBand: "unavailable"
    }
  ],
  summary: {
    campaignCount: 2,
    totalSpend: 100,
    totalRevenue: 450,
    overallRoas: 4.5
  },
  chart: [
    { campaignId: "C001", campaignName: "Search", revenue: 400 },
    { campaignId: "C002", campaignName: "Retargeting", revenue: 50 }
  ],
  validationIssues: []
};

const unselectedDataset: CampaignDatasetView = {
  import: null,
  imports: dataset.imports,
  campaigns: [],
  summary: {
    campaignCount: 0,
    totalSpend: 0,
    totalRevenue: 0,
    overallRoas: null
  },
  chart: [],
  validationIssues: []
};

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <CampaignDashboard />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      json: async () => ({ success: true, data: dataset })
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CampaignDashboard", () => {
  it("renders a dashboard-shaped skeleton while loading campaign data", () => {
    renderDashboard();

    expect(screen.getByLabelText(/campaign dashboard loading/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/campaign summary loading/i)).toBeInTheDocument();
  });

  it("renders a dedicated dashboard error state when seed data fails", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({ success: false, error: { message: "Seed failed" } })
    } as Response);

    renderDashboard();

    expect(await screen.findByText(/seed data could not be loaded/i)).toBeInTheDocument();
    expect(screen.getByText(/seed failed/i)).toBeInTheDocument();
  });

  it("renders summary, table, filter, chart, and upload controls", async () => {
    renderDashboard();

    expect(await screen.findByRole("heading", { name: /campaign performance dashboard/i })).toBeInTheDocument();
    expect(screen.getAllByText("$100.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Search").length).toBeGreaterThan(0);
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getAllByText("Unavailable").length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/minimum roas/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/stored csv/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/upload campaign csv/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/revenue by campaign chart/i)).toBeInTheDocument();
  });

  it("starts with stored CSV options even when no dataset is selected", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({ success: true, data: unselectedDataset })
    } as Response);

    renderDashboard();

    expect(await screen.findByText(/no active dataset/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/stored csv/i)).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /seed csv/i })).toBeInTheDocument();
    expect(screen.getByText(/no accepted campaign rows are available/i)).toBeInTheDocument();
  });

  it("requests a stored CSV when the selector changes", async () => {
    const user = userEvent.setup();
    renderDashboard();

    const selector = await screen.findByLabelText(/stored csv/i);
    await user.selectOptions(selector, "import-2");

    await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.objectContaining({ search: "?importId=import-2" })));
  });

  it("blocks invalid minimum ROAS input locally", async () => {
    const user = userEvent.setup();
    renderDashboard();

    const filter = await screen.findByLabelText(/minimum roas/i);
    await user.type(filter, "-1");

    expect(screen.getByText(/enter a non-negative number/i)).toBeInTheDocument();
  });

  it("uploads a selected CSV and refreshes data", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue({
      json: async () => ({ success: true, data: dataset })
    } as Response);

    renderDashboard();

    const input = await screen.findByLabelText(/upload campaign csv/i);
    const file = new File(["campaign_id,campaign_name,spend,revenue,conversions,platform"], "campaigns.csv", {
      type: "text/csv"
    });

    await user.upload(input, file);
    await user.click(screen.getByRole("button", { name: /import csv/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/campaigns/imports"), expect.any(Object)));
  });
});
