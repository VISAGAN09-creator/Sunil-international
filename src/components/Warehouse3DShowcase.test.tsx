import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import WarehouseWalkthroughCanvas from "@/components/WarehouseWalkthroughCanvas";
import Warehouse3DExplorer from "@/components/Warehouse3DExplorer";
import WarehouseStatementSection from "@/components/WarehouseStatementSection";
import WarehouseCollageSection from "@/components/WarehouseCollageSection";

afterEach(() => cleanup());

describe("3D Warehouse Homepage Showcase", () => {
  it("renders the scroll-driven walkthrough hero with bright real footage and stage pill", () => {
    render(
      <MemoryRouter>
        <WarehouseWalkthroughCanvas />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Your Trusted Warehousing Partner in Chennai" }),
    ).toBeInTheDocument();
    expect(screen.getByText("RECEIVE")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Request a Warehouse Quotation" })).toHaveAttribute("href", "/contact");
  });

  it("switches interactive 3D/2D warehouse zones and displays verified operational specs", () => {
    render(
      <MemoryRouter>
        <Warehouse3DExplorer />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Explore our warehouse zones in 3D" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "OM DVX30 Forklifts & Floor Crew" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /01 Receiving/i }));
    expect(screen.getByRole("heading", { level: 3, name: "Container Dock & Inward Staging" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /02 Storage/i }));
    expect(screen.getByRole("heading", { level: 3, name: "Clear-Span Covered & Open-Yard Bays" })).toBeInTheDocument();
  });

  it("renders the editorial collage, cycles the 3-card fanned deck, and renders the centered statement", () => {
    render(
      <MemoryRouter>
        <WarehouseCollageSection />
        <WarehouseStatementSection />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 2, name: /PUZHAL & MANALI/i })).toBeInTheDocument();
    expect(screen.getByText("03 / 06")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next facility still" }));
    expect(screen.getByText("04 / 06")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous facility still" }));
    expect(screen.getByText("03 / 06")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Inspect still: Clear-Span Bulk Bays/i }));
    expect(screen.getByRole("dialog", { name: "Clear-Span Bulk Bays" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    expect(screen.getAllByText(/100,000/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("link", { name: "Explore infrastructure" })).toHaveAttribute("href", "/infrastructure");
  });
});
