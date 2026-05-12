// @/app/kelola-material/page.tsx

import { Package, Plus } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ProductList from "@/components/ProductList";
import Sidebar from "@/components/Sidebar";
import { getProducts } from "@/lib/actions/product";

export default async function KelolaMaterialPage() {
  let products: import("@/types/product").Product[] = [];

  try {
    const response = await getProducts();
    products = response.data;
  } catch (_error) {
    redirect("/");
  }

  // Format currency
  const _formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Material
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen data material stone crusher
            </p>
          </div>
          <Link
            href="/kelola-material/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Material
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Total Material</p>
            <p className="text-2xl font-bold text-foreground">
              {products.length}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Material Aktif</p>
            <p className="text-2xl font-bold text-primary">
              {products.filter((p) => p.aktif).length}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Material Nonaktif</p>
            <p className="text-2xl font-bold text-text-secondary">
              {products.filter((p) => !p.aktif).length}
            </p>
          </div>
        </div>

        {/* Product List with Branch Filtering */}
        <ProductList products={products} />

        {/* Empty State */}
        {products.length === 0 && (
          <div className="text-center py-12 bg-card-bg border border-card-border rounded-xl shadow-md">
            <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada material
            </h3>
            <p className="text-text-secondary mb-6">
              Tambahkan material pertama Anda
            </p>
            <Link
              href="/kelola-material/create"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Material
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
