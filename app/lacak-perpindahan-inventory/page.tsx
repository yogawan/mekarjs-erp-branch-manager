// @/app/lacak-perpindahan-inventory/page.tsx

import {
  ArrowRight,
  Calendar,
  FileText,
  Package,
  Plus,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getInventoryMovements } from "@/lib/actions/inventoryMovement";

export default async function LacakPerpindahanInventoryPage() {
  let movements: import("@/types/inventoryMovement").InventoryMovement[] = [];

  try {
    const response = await getInventoryMovements();
    movements = response.data;
  } catch (_error) {
    redirect("/");
  }

  // Calculate stats
  const totalMovements = movements.length;
  const totalQuantity = movements.reduce((sum, m) => sum + m.jumlah, 0);
  const uniqueProducts = new Set(movements.map((m) => m.produkId._id)).size;
  const uniqueWarehouses = new Set([
    ...movements.map((m) => m.gudangAsalId._id),
    ...movements.map((m) => m.gudangTujuanId._id),
  ]).size;

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Lacak Perpindahan Inventory
            </h1>
            <p className="text-text-secondary mt-1">
              Monitor perpindahan barang antar gudang
            </p>
          </div>
          <Link
            href="/lacak-perpindahan-inventory/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-black rounded-full hover:bg-primary/90 transition font-medium whitespace-nowrap shadow-md"
          >
            <Plus className="w-5 h-5" />
            Catat Perpindahan Barang
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm mb-1">
              Total Perpindahan
            </p>
            <p className="text-2xl font-bold text-foreground">
              {totalMovements}
            </p>
          </div>
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm mb-1">Total Kuantitas</p>
            <p className="text-2xl font-bold text-primary">{totalQuantity}</p>
          </div>
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm mb-1">Produk Berbeda</p>
            <p className="text-2xl font-bold text-primary">{uniqueProducts}</p>
          </div>
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm mb-1">Gudang Terlibat</p>
            <p className="text-2xl font-bold text-primary">
              {uniqueWarehouses}
            </p>
          </div>
        </div>

        {/* Movements Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {movements.map((movement) => (
            <div
              key={movement._id}
              className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Product Info */}
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Package className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">
                    {movement.produkId.nama}
                  </h3>
                  <p className="text-xs text-text-secondary">
                    SKU: {movement.produkId.kodeSku}
                  </p>
                  <span className="inline-block mt-1 px-2 py-1 bg-primary/20 text-foreground rounded-full text-xs font-medium">
                    {movement.tipe}
                  </span>
                </div>
              </div>

              {/* Quantity */}
              <div className="bg-primary/10 p-3 rounded-2xl mb-4">
                <p className="text-xs text-text-secondary mb-1">Jumlah</p>
                <p className="text-lg font-bold text-foreground">
                  {movement.jumlah} {movement.produkId.satuan}
                </p>
              </div>

              {/* Warehouse Transfer */}
              <div className="space-y-3 mb-4">
                {/* Source Warehouse */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Warehouse className="w-4 h-4 text-primary" />
                      <p className="text-xs text-primary font-medium">Dari</p>
                    </div>
                    <p className="font-semibold text-sm text-foreground">
                      {movement.gudangAsalId.nama}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {movement.gudangAsalId.kode}
                    </p>
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex justify-center">
                  <ArrowRight className="w-5 h-5 text-text-muted" />
                </div>

                {/* Destination Warehouse */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Warehouse className="w-4 h-4 text-primary" />
                      <p className="text-xs text-primary font-medium">Ke</p>
                    </div>
                    <p className="font-semibold text-sm text-foreground">
                      {movement.gudangTujuanId.nama}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {movement.gudangTujuanId.kode}
                    </p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {movement.catatan && (
                <div className="bg-background p-3 rounded-2xl mb-4 border border-card-border">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-text-secondary" />
                    <p className="text-xs text-text-secondary font-medium">
                      Catatan
                    </p>
                  </div>
                  <p className="text-sm text-foreground">{movement.catatan}</p>
                </div>
              )}

              {/* Date */}
              <div className="pt-3 border-t border-card-border mb-4">
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(movement.createdAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-card-border flex gap-2">
                <Link
                  href={`/lacak-perpindahan-inventory/${movement._id}/detail`}
                  className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:bg-background/80 transition text-sm font-medium border border-card-border"
                >
                  Detail
                </Link>
                <Link
                  href={`/lacak-perpindahan-inventory/${movement._id}/update`}
                  className="flex-1 text-center px-4 py-2 bg-primary text-black rounded-full hover:bg-primary/90 transition text-sm font-medium shadow-sm"
                >
                  Ubah
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {movements.length === 0 && (
          <div className="text-center py-12 bg-card-bg rounded-3xl border border-card-border shadow-sm">
            <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada perpindahan inventory
            </h3>
            <p className="text-text-secondary">
              Data perpindahan barang akan muncul di sini
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
