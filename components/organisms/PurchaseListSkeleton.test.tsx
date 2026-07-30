/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import PurchaseListSkeleton from "./PurchaseListSkeleton";

describe("PurchaseListSkeleton", () => {
  it("renders skeleton with animate-pulse", () => {
    const { container } = render(<PurchaseListSkeleton />);
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });
});
