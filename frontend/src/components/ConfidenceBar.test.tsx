import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ConfidenceBar } from "./ConfidenceBar";

describe("ConfidenceBar", () => {
  it("renders the label and formatted percentage", () => {
    render(<ConfidenceBar label="Golden Retriever" value={0.911} />);
    expect(screen.getByText("Golden Retriever")).toBeInTheDocument();
    expect(screen.getByText("91.1%")).toBeInTheDocument();
  });

  it("exposes an accessible progressbar with a clamped value", () => {
    render(<ConfidenceBar label="Beagle" value={1.5} />);
    const bar = screen.getByRole("progressbar", { name: /beagle confidence/i });
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });
});
