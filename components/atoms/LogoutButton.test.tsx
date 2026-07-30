/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockLogoutAction = vi.hoisted(() => vi.fn());
vi.mock("@/lib/actions/auth", () => ({ logoutAction: mockLogoutAction }));

import LogoutButton from "./LogoutButton";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LogoutButton", () => {
  it("renders logout button", () => {
    render(<LogoutButton />);
    expect(screen.getByRole("button")).toHaveTextContent("Logout");
  });

  it("calls logoutAction on click", async () => {
    const user = userEvent.setup();
    render(<LogoutButton />);
    await user.click(screen.getByRole("button"));
    expect(mockLogoutAction).toHaveBeenCalledOnce();
  });

  it("disables while pending", async () => {
    mockLogoutAction.mockImplementation(
      () => new Promise((r) => setTimeout(r, 100)),
    );
    const user = userEvent.setup();
    render(<LogoutButton />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
