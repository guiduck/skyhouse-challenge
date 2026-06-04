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

  it("navigates to the Part 2 insights artifact", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    await user.click(screen.getByRole("button", { name: /openai campaign insights/i }));

    expect(screen.getByRole("heading", { name: /openai campaign insights/i })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { level: 2, name: /campaign insights/i })).toBeInTheDocument();
    expect(screen.getByText(/full import/i)).toBeInTheDocument();
  });

  it("navigates to the Part 3 bug hunt artifact", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    await user.click(screen.getByRole("button", { name: /bug hunt/i }));

    expect(screen.getByRole("heading", { level: 1, name: /bug hunt/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /bug hunt fixes/i })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getAllByText(/validation evidence/i)).toHaveLength(5);
  });

  it("navigates to the Part 4 system design artifact", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    await user.click(screen.getByRole("button", { name: /system design/i }));

    expect(screen.getByRole("heading", { level: 1, name: /system design/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /system design final answer/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /selected final answer/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /architecture alternatives/i })).toBeInTheDocument();
    expect(screen.getByText(/docs\/system-design-options\.md/i)).toBeInTheDocument();
  });

  it("renders the final thank-you chapter without placeholder validation copy", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    await user.click(screen.getByRole("button", { name: /thank you/i }));

    expect(screen.getByRole("heading", { level: 1, name: /thank you/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /thank you for the opportunity/i })).toBeInTheDocument();
    expect(screen.getByText(/thank you for reviewing the project/i)).toBeInTheDocument();
    expect(screen.queryByText(/final polish will collect/i)).not.toBeInTheDocument();
  });

  it("moves to the next exercise from the last dialogue beat", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    await user.click(screen.getByRole("button", { name: /^next$/i }));
    await user.click(screen.getByRole("button", { name: /^next$/i }));
    await user.click(screen.getByRole("button", { name: /next exercise/i }));

    expect(screen.getByRole("heading", { level: 1, name: /openai campaign insights/i })).toBeInTheDocument();
    expect(window.location.search).toContain(`chapter=${chapters[1].id}`);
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
