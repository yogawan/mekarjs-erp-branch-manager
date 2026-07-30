/**
 * @vitest-environment jsdom
 */

import { screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { server } from "@/tests/setup/msw-server";
import { render } from "@/tests/setup/test-utils";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

import LoginPage from "./page";

describe("LoginPage Integration", () => {
  it("renders login heading", () => {
    render(<LoginPage />);
    expect(screen.getByText(/masuk dan kelola bisnis/i)).toBeInTheDocument();
  });

  it("renders MekarJS ERP branding", () => {
    render(<LoginPage />);
    expect(screen.getByText(/MekarJS ERP System/i)).toBeInTheDocument();
  });

  it("renders LoginForm with email input", () => {
    render(<LoginPage />);
    expect(screen.getByPlaceholderText(/masukan email/i)).toBeInTheDocument();
  });

  it("renders LoginForm with password input", () => {
    render(<LoginPage />);
    expect(screen.getByPlaceholderText(/\*+/)).toBeInTheDocument();
  });

  it("renders submit button", () => {
    render(<LoginPage />);
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  it("renders footer text", () => {
    render(<LoginPage />);
    const elements = screen.getAllByText(/PT. Mekar Jaya Sejahtera/i);
    expect(elements.length).toBeGreaterThanOrEqual(1);
  });
});
