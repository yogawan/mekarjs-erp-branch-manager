/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Product } from "@/types/product";
import ProductList from "./ProductList";

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  _id: "1",
  nama: "Besi Hollow",
  kodeSku: "BH-001",
  deskripsi: "Desc",
  satuan: "batang",
  hargaJual: 150000,
  aktif: true,
  cabangId: { _id: "cbg1", namaCabang: "Cabang A", kodeCabang: "CBG-A" },
  ...overrides,
});

describe("ProductList", () => {
  it("renders product names", () => {
    render(<ProductList products={[makeProduct()]} />);
    expect(screen.getByText("Besi Hollow")).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<ProductList products={[]} />);
    expect(screen.getByText("Tidak ada produk")).toBeInTheDocument();
  });

  it("shows Aktif/Nonaktif badge", () => {
    render(
      <ProductList products={[makeProduct({ _id: "2", aktif: false })]} />,
    );
    expect(screen.getByText("Nonaktif")).toBeInTheDocument();
  });
});
