/**
 * @vitest-environment jsdom
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Button from "./Button";

describe("Button", () => {
  it("renders a button with text", () => {
    render(<Button />);
    expect(screen.getByRole("button")).toHaveTextContent("Ini Button");
  });

  it("has type button", () => {
    render(<Button />);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });
});
