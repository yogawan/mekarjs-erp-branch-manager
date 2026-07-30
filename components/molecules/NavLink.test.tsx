/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NavLink from "./NavLink";

describe("NavLink", () => {
  it("renders navigation label", () => {
    render(<NavLink />);
    expect(screen.getByText("Navigation")).toBeInTheDocument();
  });

  it("renders a button", () => {
    render(<NavLink />);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});
