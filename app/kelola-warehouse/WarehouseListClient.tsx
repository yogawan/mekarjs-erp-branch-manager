"use client";

import {
  AlertCircle,
  CheckCircle2,
  FileText,
  MapPin,
  Plus,
  Trash2,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteWarehouse } from "@/lib/actions/warehouse";
import type { Warehouse as WarehouseEntity } from "@/types/warehouse";

interface WarehouseListClientProps {
  initialWarehouses: WarehouseEntity[];
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Gagal menghapus warehouse";
}

export default function WarehouseListClient({
  initialWarehouses,
}: WarehouseListClientProps) {
  const router = useRouter();
  const [warehouses, setWarehouses] = useState(initialWarehouses);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleDelete = async (warehouseId: string, warehouseName: string) => {
    if (deletingId) {
      return;
    }

    const isConfirmed = window.confirm(`Hapus warehouse "${warehouseName}"?`);

    if (!isConfirmed) {
      return;
    }

    setFeedback(null);
    setDeletingId(warehouseId);

    try {
      const response = await deleteWarehouse(warehouseId);

      setWarehouses((currentWarehouses) =>
        currentWarehouses.filter(
          (currentWarehouse) => currentWarehouse._id !== warehouseId,
        ),
      );
      setFeedback({
        type: "success",
        message:
          response.message || `Warehouse "${warehouseName}" berhasil dihapus`,
      });
    } catch (error) {
      const message = getErrorMessage(error);

      if (message === "Session Anda telah berakhir, silakan login kembali") {
        router.push("/");
        return;
      }

      setFeedback({
        type: "error",
        message,
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {feedback && (
        <div
          className={`mb-6 flex items-start gap-3 rounded-3xl border px-5 py-4 ${
            feedback.type === "success"
              ? "border-green-200 bg-green-50 text-green-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <p className="text-sm font-medium">{feedback.message}</p>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-card-border bg-card-bg p-5">
          <p className="text-sm text-text-secondary">Total Warehouse</p>
          <p className="text-2xl font-bold text-foreground">
            {warehouses.length}
          </p>
        </div>
        <div className="rounded-3xl border border-card-border bg-card-bg p-5">
          <p className="text-sm text-text-secondary">Lokasi Berbeda</p>
          <p className="text-2xl font-bold text-blue-600">
            {new Set(warehouses.map((warehouse) => warehouse.alamat)).size}
          </p>
        </div>
      </div>

      {warehouses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {warehouses.map((warehouse) => {
            const isDeleting = deletingId === warehouse._id;

            return (
              <div
                key={warehouse._id}
                className="rounded-4xl border border-card-border bg-card-bg p-6 transition"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Warehouse className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {warehouse.nama}
                      </h3>
                      <span className="mt-1 inline-block rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                        {warehouse.kode}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mb-4 flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-text-secondary" />
                  <span className="line-clamp-2 text-sm text-text-secondary">
                    {warehouse.alamat}
                  </span>
                </div>

                <div className="mb-4 rounded-2xl bg-background p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-text-secondary" />
                    <span className="text-sm font-medium text-foreground">
                      Deskripsi
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm text-text-secondary">
                    {warehouse.deskripsi}
                  </p>
                </div>

                <div className="flex gap-2 border-t border-card-border pt-4">
                  <button
                    type="button"
                    onClick={() => handleDelete(warehouse._id, warehouse.nama)}
                    disabled={isDeleting || deletingId !== null}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-red-200 bg-red-500/20 px-4 py-2 text-center text-sm font-medium text-red-600 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    {isDeleting ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-card-border bg-card-bg py-12 text-center">
          <Warehouse className="mx-auto mb-4 h-16 w-16 text-text-muted" />
          <h3 className="mb-2 text-xl font-semibold text-foreground">
            Belum ada warehouse
          </h3>
          <p className="mb-6 text-text-secondary">
            Tambahkan warehouse pertama Anda
          </p>
          <Link
            href="/kelola-warehouse/create"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-foreground transition hover:opacity-90"
          >
            <Plus className="h-5 w-5" />
            Tambah Warehouse
          </Link>
        </div>
      )}
    </>
  );
}
