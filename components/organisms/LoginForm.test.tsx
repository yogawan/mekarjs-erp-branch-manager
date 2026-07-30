/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockLoginAction = vi.hoisted(() => vi.fn(() => null));
vi.mock("@/lib/actions/auth", () => ({ loginAction: mockLoginAction }));

import LoginForm from "./LoginForm";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LoginForm", () => {
  it("renders email input", () => {
    render(<LoginForm />);
    expect(screen.getByPlaceholderText(/masukan email/i)).toBeInTheDocument();
  });

  it("renders password input", () => {
    render(<LoginForm />);
    expect(screen.getByPlaceholderText(/\*+/)).toBeInTheDocument();
  });

  it("renders submit button", () => {
    render(<LoginForm />);
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });
});
