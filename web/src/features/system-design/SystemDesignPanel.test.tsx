import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SystemDesignPanel } from "./components/SystemDesignPanel";

describe("SystemDesignPanel", () => {
  it("renders the final answer before the alternatives summary", () => {
    render(<SystemDesignPanel />);

    const finalAnswer = screen.getByRole("region", { name: /selected final answer/i });
    const alternatives = screen.getByRole("region", { name: /architecture alternatives/i });

    expect(finalAnswer).toBeInTheDocument();
    expect(alternatives).toBeInTheDocument();
    expect(finalAnswer.compareDocumentPosition(alternatives) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText(/balanced production design/i)).toBeInTheDocument();
  });

  it("summarizes all architecture options and marks the selected one", () => {
    render(<SystemDesignPanel />);

    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("heading", { name: /simple direct ingestion/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /balanced production/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /scalable event-driven platform/i })).toBeInTheDocument();
    expect(screen.getAllByText(/^selected$/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/docs\/system-design-options\.md/i)).toBeInTheDocument();
  });

  it("shows required topic coverage and validation evidence", () => {
    render(<SystemDesignPanel />);

    expect(screen.getByText(/chosen stack/i)).toBeInTheDocument();
    expect(screen.getByText(/webhook failures/i)).toBeInTheDocument();
    expect(screen.getByText(/retries and replay/i)).toBeInTheDocument();
    expect(screen.getByText(/duplicate events/i)).toBeInTheDocument();
    expect(screen.getByText(/scaling model/i)).toBeInTheDocument();
    expect(screen.getByText(/database structure/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /live dashboard/i })).toBeInTheDocument();
    expect(screen.getByText(/system-design-content\.test\.ts/i)).toBeInTheDocument();
  });

  it("shows the staged evolution path and plain-English terms", () => {
    render(<SystemDesignPanel />);

    expect(screen.getByRole("region", { name: /evolution path/i })).toBeInTheDocument();
    expect(screen.getByText(/mvp: small front desk/i)).toBeInTheDocument();
    expect(screen.getByText(/production: front desk plus back office/i)).toBeInTheDocument();
    expect(screen.getByText(/scale: mmo event world/i)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /simple term explanations/i })).toBeInTheDocument();
    expect(screen.getByText(/^Webhook$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Event bus$/i)).toBeInTheDocument();
  });
});
