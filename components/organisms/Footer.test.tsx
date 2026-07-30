/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

describe("Footer", () => {
  it("renders footer element", () => {
    render(<Footer />);
    expect(document.querySelector("footer")).toBeInTheDocument();
  });

  it("contains navigation labels", () => {
    render(<Footer />);
    expect(screen.getAllByText("Navigation").length).toBeGreaterThan(0);
  });
});
