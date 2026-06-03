import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { chapters } from "./data/chapters";

const dataset = {
  import: {
    id: "import-1",
    source: "seed",
    filename: null,
    status: "parsed",
    isActive: true,
    rowCount: 0,
    validRowCount: 0,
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
      rowCount: 0,
      validRowCount: 0,
      rejectedRowCount: 0,
      createdAt: "2026-06-03T00:00:00.000Z"
    }
  ],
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

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      json: async () => ({ success: true, data: dataset })
    })
  );
});

function renderApp() {
  window.history.replaceState({}, "", "/");

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

describe("App shell", () => {
  it("starts at the welcome screen and enters the first chapter", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));

    expect(screen.getByRole("heading", { level: 1, name: /campaign dashboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/dialogue/i)).toBeInTheDocument();
  });

  it("navigates between placeholder chapters", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    await user.click(screen.getByRole("button", { name: /openai campaign insights/i }));

    expect(screen.getByRole("heading", { name: /openai campaign insights/i })).toBeInTheDocument();
    expect(screen.getByText(/Insights panel placeholder/i)).toBeInTheDocument();
  });

  it("renders every placeholder chapter from navigation", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));

    for (const chapter of chapters) {
      await user.click(screen.getByRole("button", { name: new RegExp(chapter.title, "i") }));

      expect(screen.getByRole("heading", { level: 1, name: chapter.title })).toBeInTheDocument();
      expect((await screen.findAllByText(chapter.artifactLabel)).length).toBeGreaterThan(0);
    }
  });

  it("falls back safely when a direct chapter link is invalid", () => {
    window.history.replaceState({}, "", "/?chapter=unknown-chapter");

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    });

    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    );

    expect(screen.getByRole("heading", { level: 1, name: /welcome, skyhouse team/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start review/i })).toBeInTheDocument();
  });
});
