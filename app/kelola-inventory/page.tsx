// @/app/kelola-inventory/page.tsx

import {
  AlertTriangle,
  Package,
  Plus,
  TrendingDown,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getInventories } from "@/lib/actions/inventory";
import type { Inventory } from "@/types/inventory";

export default async function KelolaInventoryPage() {
  let inventories: Inventory[] = [];

  try {
    const response = await getInventories();
    inventories = response.data;
  } catch (_error) {
    redirect("/");
  }

  // Calculate stats
  const totalItems = inventories.reduce((sum, inv) => sum + inv.jumlah, 0);
  const lowStockItems = inventories.filter(
    (inv) => inv.jumlah <= inv.stokMinimum,
  ).length;
  const _uniqueWarehouses = new Set(inventories.map((inv) => inv.gudangId._id))
    .size;

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Inventory
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen stok barang di gudang
            </p>
          </div>
          <Link
            href="/kelola-inventory/create"
            className="flex items-center gap-2 bg-primary text-foreground px-4 py-2 rounded-full hover:opacity-90 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Inventory
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Total Item</p>
            <p className="text-2xl font-bold text-foreground">
              {inventories.length}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Total Stok</p>
            <p className="text-2xl font-bold text-primary">{totalItems}</p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Stok Rendah</p>
            <p className="text-2xl font-bold text-red-600">{lowStockItems}</p>
          </div>
        </div>

        {/* Inventories Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {inventories.map((inventory) => (
            <div
              key={inventory._id}
              className="bg-card-bg border border-card-border rounded-4xl p-6 transition hover:shadow-lg"
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">
                      {inventory.produkId?.nama || "Produk Tidak Tersedia"}
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      {inventory.produkId?.kodeSku}
                    </p>
                    {inventory.jumlah <= inventory.stokMinimum && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium mt-1">
                        <AlertTriangle className="w-3 h-3" />
                        Stok Rendah
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Warehouse Info */}
              <div className="bg-background p-3 rounded-2xl mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Warehouse className="w-4 h-4 text-text-secondary" />
                  <span className="text-sm font-medium text-text-secondary">
                    Gudang
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {inventory.gudangId.nama}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {inventory.gudangId.kode}
                </p>
              </div>

              {/* Stock Details */}
              <div className="space-y-3 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-text-secondary">
                    Jumlah Stok
                  </span>
                  <span className="text-lg font-bold text-foreground">
                    {inventory.jumlah}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-card-border">
                  <span className="text-sm font-medium text-text-secondary flex items-center gap-1">
                    <TrendingDown className="w-4 h-4" />
                    Stok Minimum
                  </span>
                  <span className="text-sm font-semibold text-orange-600">
                    {inventory.stokMinimum}
                  </span>
                </div>
              </div>

              {/* Stock Status Bar */}
              <div className="mb-4">
                <div className="w-full bg-background rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      inventory.jumlah <= inventory.stokMinimum
                        ? "bg-red-500"
                        : inventory.jumlah <= inventory.stokMinimum * 2
                          ? "bg-orange-500"
                          : "bg-green-500"
                    }`}
                    style={{
                      width: `${Math.min((inventory.jumlah / (inventory.stokMinimum * 3)) * 100, 100)}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-text-muted mt-1">
                  {inventory.jumlah <= inventory.stokMinimum
                    ? "Perlu restock segera"
                    : inventory.jumlah <= inventory.stokMinimum * 2
                      ? "Stok menipis"
                      : "Stok aman"}
                </p>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-card-border flex gap-2">
                <Link
                  href={`/kelola-inventory/${inventory._id}/detail`}
                  className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:opacity-80 transition text-sm font-medium"
                >
                  Detail
                </Link>
                <Link
                  href={`/kelola-inventory/${inventory._id}/update`}
                  className="flex-1 text-center px-4 py-2 bg-primary text-foreground rounded-full hover:opacity-90 transition text-sm font-medium"
                >
                  Ubah
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {inventories.length === 0 && (
          <div className="text-center py-12 bg-card-bg border border-card-border rounded-xl">
            <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada inventory
            </h3>
            <p className="text-text-secondary mb-6">
              Tambahkan inventory pertama Anda
            </p>
            <Link
              href="/kelola-inventory/create"
              className="inline-flex items-center gap-2 bg-primary text-foreground px-6 py-3 rounded-lg hover:opacity-90 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Inventory
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
