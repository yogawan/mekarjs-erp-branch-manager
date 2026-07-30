/**
 * @vitest-environment jsdom
 */

import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockUsePathname = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ usePathname: mockUsePathname }));

import PageLoadingIndicator from "./PageLoadingIndicator";

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("PageLoadingIndicator", () => {
  it("does not show on initial mount", () => {
    mockUsePathname.mockReturnValue("/initial");
    render(<PageLoadingIndicator />);
    expect(document.querySelector(".backdrop-blur-sm")).toBeFalsy();
  });

  it("shows loading when pathname changes", () => {
    vi.useFakeTimers();
    mockUsePathname.mockReturnValue("/initial");
    const { rerender } = render(<PageLoadingIndicator />);
    mockUsePathname.mockReturnValue("/new-page");
    act(() => {
      rerender(<PageLoadingIndicator />);
    });
    expect(document.querySelector(".backdrop-blur-sm")).toBeTruthy();
  });

  it("hides after timeout", () => {
    vi.useFakeTimers();
    mockUsePathname.mockReturnValue("/initial");
    const { rerender } = render(<PageLoadingIndicator />);
    mockUsePathname.mockReturnValue("/new-page");
    act(() => {
      rerender(<PageLoadingIndicator />);
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(document.querySelector(".backdrop-blur-sm")).toBeFalsy();
  });
});
