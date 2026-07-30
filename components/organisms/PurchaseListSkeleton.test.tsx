/**
 * @vitest-environment jsdom
 */

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PurchaseListSkeleton from "./PurchaseListSkeleton";

describe("PurchaseListSkeleton", () => {
  it("renders skeleton with animate-pulse", () => {
    const { container } = render(<PurchaseListSkeleton />);
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });
});
