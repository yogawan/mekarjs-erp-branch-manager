/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUsePathname = vi.hoisted(() => vi.fn());
const mockToggleTheme = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({ usePathname: mockUsePathname }));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));
vi.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ theme: "light" as const, toggleTheme: mockToggleTheme }),
}));

import Sidebar from "./Sidebar";

beforeEach(() => {
  vi.clearAllMocks();
  mockUsePathname.mockReturnValue("/dashboard-keuangan");
});

describe("Sidebar", () => {
  it("renders brand", () => {
    render(<Sidebar />);
    expect(screen.getByText("MekarJS ERP")).toBeInTheDocument();
  });

  it("renders module sections", () => {
    render(<Sidebar />);
    expect(screen.getByText("Keuangan & Akuntansi")).toBeInTheDocument();
  });

  it("highlights active item", () => {
    render(<Sidebar />);
    const classes =
      screen.getByText("Dashboard Keuangan").closest("a")?.className ?? "";
    expect(classes.split(/\s+/)).toContain("bg-primary");
  });
});
