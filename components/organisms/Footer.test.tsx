/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
