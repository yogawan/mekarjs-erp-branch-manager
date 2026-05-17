"use client";

import {
  AlertCircle,
  CheckCircle2,
  FileText,
  MapPin,
  Plus,
  Search,
  Trash2,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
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

  // Search and Sort states
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const filteredWarehouses = useMemo(() => {
    let result = [...warehouses];

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (warehouse) =>
          warehouse.nama.toLowerCase().includes(query) ||
          warehouse.kode.toLowerCase().includes(query) ||
          warehouse.alamat.toLowerCase().includes(query),
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
          );
        case "nama_asc":
          return a.nama.localeCompare(b.nama);
        case "nama_desc":
          return b.nama.localeCompare(a.nama);
        default:
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
      }
    });

    return result;
  }, [warehouses, searchQuery, sortBy]);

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

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, kode, atau alamat warehouse..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>
        <div className="relative min-w-[200px]">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full pl-4 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="nama_asc">Nama (A-Z)</option>
            <option value="nama_desc">Nama (Z-A)</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <title>Chevron down</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-card-border bg-background p-5">
          <p className="text-sm text-text-secondary">Total Warehouse</p>
          <p className="text-2xl font-bold text-foreground">
            {filteredWarehouses.length}
          </p>
        </div>
        <div className="rounded-3xl border border-card-border bg-background p-5">
          <p className="text-sm text-text-secondary">Lokasi Berbeda</p>
          <p className="text-2xl font-bold text-blue-600">
            {
              new Set(filteredWarehouses.map((warehouse) => warehouse.alamat))
                .size
            }
          </p>
        </div>
      </div>

      {filteredWarehouses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {filteredWarehouses.map((warehouse) => {
            const isDeleting = deletingId === warehouse._id;

            return (
              <div
                key={warehouse._id}
                className="rounded-4xl border border-card-border bg-background p-6 transition hover:border-primary/50"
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

                <div className="mb-4 rounded-2xl bg-card-bg p-3 border border-card-border">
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
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-red-200 bg-red-500/10 px-4 py-2 text-center text-sm font-medium text-red-600 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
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
        <div className="rounded-3xl border border-card-border bg-background py-12 text-center mt-6">
          <Warehouse className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h3 className="mb-2 text-xl font-semibold text-foreground">
            {warehouses.length === 0
              ? "Belum ada warehouse"
              : "Data tidak ditemukan"}
          </h3>
          <p className="mb-6 text-text-secondary">
            {warehouses.length === 0
              ? "Tambahkan warehouse pertama Anda"
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          <div className="flex justify-center gap-3">
            {warehouses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSortBy("newest");
                }}
                className="inline-flex items-center gap-2 border border-card-border px-6 py-3 rounded-xl text-foreground transition hover:bg-card-bg"
              >
                Reset Filter
              </button>
            )}
            {warehouses.length === 0 && (
              <Link
                href="/kelola-warehouse/create"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white transition hover:bg-yellow-600"
              >
                <Plus className="h-5 w-5" />
                Tambah Warehouse
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
