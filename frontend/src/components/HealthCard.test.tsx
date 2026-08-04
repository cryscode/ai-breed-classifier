import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HealthCard } from "./HealthCard";
import type { HealthProfile } from "@/lib/types";

const base: HealthProfile = {
  breed: "golden_retriever",
  display_name: "Golden Retriever",
  conditions: ["Hip and elbow dysplasia", "Cancer"],
  screenings: ["OFA hip screening"],
  care: ["Maintain a healthy weight"],
  needs_review: false,
  disclaimer: "Not veterinary advice.",
};

describe("HealthCard", () => {
  it("renders conditions, screenings, care and the disclaimer", () => {
    render(<HealthCard profile={base} />);
    expect(screen.getByText("Golden Retriever")).toBeInTheDocument();
    expect(screen.getByText("Hip and elbow dysplasia")).toBeInTheDocument();
    expect(screen.getByText("OFA hip screening")).toBeInTheDocument();
    expect(screen.getByText("Maintain a healthy weight")).toBeInTheDocument();
    // The disclaimer appears via the shared Disclaimer component (bold prefix +
    // the passed text), so there is at least one match.
    expect(screen.getAllByText(/not veterinary advice/i).length).toBeGreaterThan(0);
  });

  it("shows a 'General info' badge for needs_review entries", () => {
    render(<HealthCard profile={{ ...base, needs_review: true }} />);
    expect(screen.getByText(/general info/i)).toBeInTheDocument();
  });

  it("hides the badge for curated entries", () => {
    render(<HealthCard profile={base} />);
    expect(screen.queryByText(/general info/i)).not.toBeInTheDocument();
  });
});
