import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BugHuntPanel } from "./components/BugHuntPanel";

describe("BugHuntPanel", () => {
  it("renders exactly five reviewer-friendly bug cards", () => {
    render(<BugHuntPanel />);

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(5);
    expect(screen.getByText(/original fixture preserved/i)).toBeInTheDocument();
    expect(screen.getByText(/production campaign dashboard/i)).toBeInTheDocument();
  });

  it("shows symptom, root cause, fix, and validation evidence for every bug", () => {
    render(<BugHuntPanel />);

    for (const card of screen.getAllByRole("article")) {
      expect(within(card).getByText(/symptom/i)).toBeInTheDocument();
      expect(within(card).getByText(/root cause/i)).toBeInTheDocument();
      expect(within(card).getByText(/^fix$/i)).toBeInTheDocument();
      expect(within(card).getByText(/validation evidence/i)).toBeInTheDocument();
      expect(within(card).getByText(/^before$/i)).toBeInTheDocument();
      expect(within(card).getByText(/^after$/i)).toBeInTheDocument();
    }

    expect(screen.getAllByText(/express\.json\(\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/revenue \/ spend/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/parseFloat/i).length).toBeGreaterThan(0);
  });
});
