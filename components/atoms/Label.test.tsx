/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Label from "./Label";

describe("Label", () => {
  it("renders a label with text", () => {
    render(<Label htmlFor="email">Email Address</Label>);
    const label = screen.getByText("Email Address");
    expect(label).toBeInTheDocument();
    expect(label.tagName).toBe("LABEL");
  });

  it("sets htmlFor attribute", () => {
    render(<Label htmlFor="email">Email</Label>);
    expect(screen.getByText("Email")).toHaveAttribute("for", "email");
  });

  it("applies custom className", () => {
    render(
      <Label htmlFor="input" className="text-red-500">
        Error
      </Label>,
    );
    expect(screen.getByText("Error").className).toContain("text-red-500");
  });
});
