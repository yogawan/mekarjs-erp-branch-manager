"use client";

import {
  ArrowRight,
  Calendar,
  FileText,
  Package,
  Warehouse,
} from "lucide-react";
import { useState } from "react";
import { deleteInventoryMovement } from "@/lib/actions/inventoryMovement";
import type { InventoryMovement } from "@/types/inventoryMovement";

interface Props {
  initialMovements: InventoryMovement[];
}

export default function MovementListClient({ initialMovements }: Props) {
  const [movements, setMovements] = useState(initialMovements);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus perpindahan ini?")) {
      return;
    }

    setError(null);
    setDeletingId(id);

    try {
      await deleteInventoryMovement(id);

      setMovements((current) =>
        current.filter((movement) => movement._id !== id),
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menghapus perpindahan inventory",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
          <p className="text-text-secondary text-sm mb-1">Total Perpindahan</p>
          <p className="text-2xl font-bold text-foreground">
            {movements.length}
          </p>
        </div>
        <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
          <p className="text-text-secondary text-sm mb-1">Total Kuantitas</p>
          <p className="text-2xl font-bold text-primary">
            {movements.reduce((sum, movement) => sum + movement.jumlah, 0)}
          </p>
        </div>
        <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
          <p className="text-text-secondary text-sm mb-1">Produk Berbeda</p>
          <p className="text-2xl font-bold text-primary">
            {new Set(movements.map((movement) => movement.produkId._id)).size}
          </p>
        </div>
        <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
          <p className="text-text-secondary text-sm mb-1">Gudang Terlibat</p>
          <p className="text-2xl font-bold text-primary">
            {
              new Set(
                movements
                  .flatMap((movement) => [
                    movement.gudangId?._id,
                    movement.gudangAsalId?._id,
                    movement.gudangTujuanId?._id,
                  ])
                  .filter((warehouseId): warehouseId is string =>
                    Boolean(warehouseId),
                  ),
              ).size
            }
          </p>
        </div>
      </div>

      {movements.length === 0 ? (
        <div className="text-center py-12 bg-card-bg rounded-3xl border border-card-border shadow-sm">
          <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            Belum ada perpindahan inventory
          </h3>
          <p className="text-text-secondary">
            Data perpindahan barang akan muncul di sini
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {movements.map((movement) => (
            <div
              key={movement._id}
              className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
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

              <div className="bg-primary/10 p-3 rounded-2xl mb-4">
                <p className="text-xs text-text-secondary mb-1">Jumlah</p>
                <p className="text-lg font-bold text-foreground">
                  {movement.jumlah} {movement.produkId.satuan}
                </p>
              </div>

              {movement.tipe === "TRANSFER" ? (
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Warehouse className="w-4 h-4 text-primary" />
                        <p className="text-xs text-primary font-medium">Dari</p>
                      </div>
                      <p className="font-semibold text-sm text-foreground">
                        {movement.gudangAsalId?.nama || "-"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {movement.gudangAsalId?.kode || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <ArrowRight className="w-5 h-5 text-text-muted" />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Warehouse className="w-4 h-4 text-primary" />
                        <p className="text-xs text-primary font-medium">Ke</p>
                      </div>
                      <p className="font-semibold text-sm text-foreground">
                        {movement.gudangTujuanId?.nama || "-"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {movement.gudangTujuanId?.kode || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-4 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                  <div className="flex items-center gap-2 mb-1">
                    <Warehouse className="w-4 h-4 text-primary" />
                    <p className="text-xs text-primary font-medium">Gudang</p>
                  </div>
                  <p className="font-semibold text-sm text-foreground">
                    {movement.gudangId?.nama || "-"}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {movement.gudangId?.kode || "-"}
                  </p>
                </div>
              )}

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

              <div className="pt-3 border-t border-card-border mb-4">
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(movement.createdAt)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-card-border flex gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(movement._id)}
                  className="flex-1 text-center px-4 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition text-sm font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={deletingId === movement._id}
                >
                  {deletingId === movement._id ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
