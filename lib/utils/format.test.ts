import { describe, expect, it } from "vitest";
import { formatCurrency, formatDate } from "@/lib/utils/format";

describe("formatCurrency", () => {
  it("formats 0 as Rp0", () => {
    expect(formatCurrency(0)).toBe("Rp\u00A00");
  });

  it("formats 1000 as Rp1.000", () => {
    expect(formatCurrency(1000)).toBe("Rp\u00A01.000");
  });

  it("formats 1000000 as Rp1.000.000", () => {
    expect(formatCurrency(1000000)).toBe("Rp\u00A01.000.000");
  });

  it("formats 99999999 correctly", () => {
    expect(formatCurrency(99999999)).toBe("Rp\u00A099.999.999");
  });

  it("formats negative values", () => {
    const result = formatCurrency(-5000);
    expect(result).toContain("-");
    expect(result).toContain("5.000");
  });

  it("formats decimal values by truncating fractions", () => {
    expect(formatCurrency(1234.56)).toBe("Rp\u00A01.235");
  });
});

describe("formatDate", () => {
  it("formats ISO date string correctly", () => {
    const result = formatDate("2025-01-10T00:00:00.000Z");
    expect(result).toContain("10");
    expect(result).toContain("Jan");
    expect(result).toContain("2025");
  });

  it("formats another date", () => {
    const result = formatDate("2024-12-25T00:00:00.000Z");
    expect(result).toContain("25");
    expect(result).toContain("Des");
    expect(result).toContain("2024");
  });
});
