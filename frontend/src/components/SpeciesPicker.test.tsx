import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SpeciesPicker } from "./SpeciesPicker";

describe("SpeciesPicker", () => {
  it("calls onChange with the chosen species", async () => {
    const onChange = vi.fn();
    render(<SpeciesPicker value={null} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: /cat/i }));
    expect(onChange).toHaveBeenCalledWith("cat");
  });

  it("marks the selected species as checked", () => {
    render(<SpeciesPicker value="dog" onChange={() => {}} />);
    expect(screen.getByRole("radio", { name: /dog/i })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: /cat/i })).toHaveAttribute("aria-checked", "false");
  });
});
