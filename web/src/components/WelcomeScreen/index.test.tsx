import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WelcomeScreen } from "./index";

describe("WelcomeScreen", () => {
  it("introduces the assessment and starts review", async () => {
    const onStart = vi.fn();
    const user = userEvent.setup();

    render(<WelcomeScreen onStart={onStart} />);

    expect(screen.getByText(/SkyHouse Agency technical assessment/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /welcome, skyhouse team/i })).toBeInTheDocument();
    expect(screen.getByText(/thank you for this opportunity/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start review/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /start review/i }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
