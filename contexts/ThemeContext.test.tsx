/**
 * @vitest-environment jsdom
 */

import { act, render, renderHook, screen } from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";

const storage: Record<string, string> = {};

beforeAll(() => {
  vi.stubGlobal("localStorage", {
    getItem: vi.fn((key: string) => storage[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      storage[key] = value;
    }),
    clear: vi.fn(() => {
      for (const k of Object.keys(storage)) delete storage[k];
    }),
  });
});

beforeEach(() => {
  for (const k of Object.keys(storage)) delete storage[k];
});
afterEach(() => {
  document.documentElement.classList.remove("dark");
});

describe("ThemeProvider", () => {
  it("defaults to light", () => {
    function Test() {
      const { theme } = useTheme();
      return <span data-testid="t">{theme}</span>;
    }
    render(
      <ThemeProvider>
        <Test />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("t")).toHaveTextContent("light");
  });

  it("toggles theme", () => {
    function _Test() {
      const { theme } = useTheme();
      return <span data-testid="t">{theme}</span>;
    }
    const { result } = renderHook(() => useTheme(), { wrapper: ThemeProvider });
    expect(result.current.theme).toBe("light");
    act(() => {
      result.current.toggleTheme();
    });
    expect(result.current.theme).toBe("dark");
  });

  it("throws outside provider", () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      "useTheme must be used within a ThemeProvider",
    );
  });
});
