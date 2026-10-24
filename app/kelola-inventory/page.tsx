// @/app/kelola-inventory/page.tsx

import { AlertTriangle, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/organisms/Sidebar";
import { getInventories } from "@/lib/actions/inventory";
import type { Inventory } from "@/types/inventory";
import InventoryGridClient from "./InventoryGridClient";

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
  const uniqueWarehouses = new Set(inventories.map((inv) => inv.gudangId._id))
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
            <p className="text-gray-600 mt-1">
              Manajemen stok barang di gudang
            </p>
          </div>
          <Link
            href="/kelola-inventory/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Inventory
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Item</p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {inventories.length}
              </p>
            </div>
            <Image
              src="/Total Material.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Stok</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {totalItems}
              </p>
            </div>
            <Image
              src="/Total Stok Saat Ini.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Stok Rendah</p>
              <p className="mt-1 text-2xl font-bold text-red-600">
                {lowStockItems}
              </p>
            </div>
            <div className="rounded-2xl p-3 bg-red-100 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Gudang</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {uniqueWarehouses}
              </p>
            </div>
            <Image
              src="/Total Pemasok.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
        </div>

        {/* Inventory Grid (Client Component for Search and Filter) */}
        <InventoryGridClient initialInventories={inventories} />
      </main>
    </div>
  );
}
