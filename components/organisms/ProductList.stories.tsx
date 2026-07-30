import type { Story, StoryDefault } from "@ladle/react";
import type { Product } from "@/types/product";
import ProductList from "./ProductList";

const mockProducts: Product[] = [
  {
    _id: "1",
    nama: "Besi Hollow",
    kodeSku: "BH-001",
    deskripsi: "Desc",
    satuan: "batang",
    hargaJual: 150000,
    aktif: true,
    cabangId: { _id: "cbg1", namaCabang: "Cabang A", kodeCabang: "CBG-A" },
  },
  {
    _id: "2",
    nama: "Semen",
    kodeSku: "SM-002",
    deskripsi: "Desc",
    satuan: "sak",
    hargaJual: 75000,
    aktif: false,
    cabangId: { _id: "cbg1", namaCabang: "Cabang A", kodeCabang: "CBG-A" },
  },
];

export default { title: "Organisms / ProductList" } satisfies StoryDefault;
export const Default: Story = () => <ProductList products={mockProducts} />;
export const Empty: Story = () => <ProductList products={[]} />;
