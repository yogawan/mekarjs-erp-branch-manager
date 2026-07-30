/**
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockPush = vi.hoisted(() => vi.fn());
const mockUsePathname = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: mockUsePathname,
}));

import TanyaAIFab from "./TanyaAIFab";

describe("TanyaAIFab", () => {
  it("renders on regular page", () => {
    mockUsePathname.mockReturnValue("/dashboard-keuangan");
    render(<TanyaAIFab />);
    expect(screen.getByText("Tanya AI")).toBeInTheDocument();
  });

  it("hides on login page", () => {
    mockUsePathname.mockReturnValue("/");
    const { container } = render(<TanyaAIFab />);
    expect(container.firstChild).toBeNull();
  });

  it("navigates to /tanya-ai on click", async () => {
    mockUsePathname.mockReturnValue("/dashboard-keuangan");
    const user = userEvent.setup();
    render(<TanyaAIFab />);
    await user.click(screen.getByRole("button"));
    expect(mockPush).toHaveBeenCalledWith("/tanya-ai");
  });
});
