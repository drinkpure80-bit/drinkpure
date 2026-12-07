import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TrustedBySection } from "@/components/home/TrustedBySection";

vi.mock("@/data/companies", () => ({
  companyPartners: Array.from({ length: 22 }, (_, index) => ({
    id: String(index + 1),
    name: `Client ${index + 1}`,
    sector: "Technology",
    monogram: "CL",
  })),
}));

describe("Corporate client ticker", () => {
  it("exposes the complete client list once to assistive technology", () => {
    render(<TrustedBySection />);

    const bar = screen.getByRole("region", { name: "Corporate clients" });
    const list = within(bar).getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(22);
    expect(within(list).getByText("Client 22")).toBeVisible();
    expect(within(list).getAllByText("CL")).toHaveLength(22);
    expect(within(bar).getAllByRole("list", { hidden: true })).toHaveLength(2);
  });

  it("toggles between pausing and resuming motion", () => {
    render(<TrustedBySection />);
    fireEvent.click(screen.getByRole("button", { name: "Pause client names" }));
    expect(document.querySelector(".home-client-track")).toHaveAttribute("data-paused", "true");

    fireEvent.click(screen.getByRole("button", { name: "Resume client names" }));
    expect(document.querySelector(".home-client-track")).toHaveAttribute("data-paused", "false");
  });
});
