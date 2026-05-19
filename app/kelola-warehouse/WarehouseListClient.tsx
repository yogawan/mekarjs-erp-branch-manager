"use client";

import {
  AlertCircle,
  FileText,
  MapPin,
  Plus,
  Search,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Warehouse as WarehouseEntity } from "@/types/warehouse";

interface WarehouseListClientProps {
  initialWarehouses: WarehouseEntity[];
  loadError?: string | null;
}

export default function WarehouseListClient({
  initialWarehouses,
  loadError,
}: WarehouseListClientProps) {
  const router = useRouter();
  const warehouses = initialWarehouses;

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
          (warehouse.alamat || "").toLowerCase().includes(query),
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

  return (
    <>
      {loadError && (
        <div className="mb-6 flex items-start gap-3 rounded-3xl border border-red-200 bg-red-50 px-5 py-4 text-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Gagal memuat warehouse</p>
            <p className="mt-1 text-sm text-red-700">{loadError}</p>
          </div>
        </div>
      )}

      {warehouses.length > 0 && (
        <>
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
                  new Set(
                    filteredWarehouses.map(
                      (warehouse) => warehouse.alamat || "Tanpa alamat",
                    ),
                  ).size
                }
              </p>
            </div>
          </div>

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
        </>
      )}

      {filteredWarehouses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {filteredWarehouses.map((warehouse) => {
            return (
              <div
                key={warehouse._id}
                className="rounded-3xl border border-card-border bg-background p-6 transition hover:border-primary/50"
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
                    {warehouse.alamat || "Alamat warehouse belum tersedia"}
                  </span>
                </div>

                <div className="mb-4 rounded-2xl bg-background p-3 border border-card-border">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-text-secondary" />
                    <span className="text-sm font-medium text-foreground">
                      Deskripsi
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm text-text-secondary">
                    {warehouse.deskripsi || "Belum ada deskripsi warehouse"}
                  </p>
                </div>

                <div className="pt-4 border-t border-card-border flex gap-2">
                  <Link
                    href={`/kelola-warehouse/${warehouse._id}/detail`}
                    className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
                  >
                    Detail
                  </Link>
                  <Link
                    href={`/kelola-warehouse/${warehouse._id}/update`}
                    className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/75 transition text-sm font-medium"
                  >
                    Ubah
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-card-border bg-background py-12 text-center mt-6">
          <Warehouse className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h3 className="mb-2 text-xl font-semibold text-foreground">
            {loadError
              ? "Gagal memuat warehouse"
              : warehouses.length === 0
                ? "Belum ada warehouse"
                : "Data tidak ditemukan"}
          </h3>
          <p className="mb-6 text-text-secondary">
            {loadError
              ? loadError
              : warehouses.length === 0
                ? "Tambahkan warehouse pertama Anda"
                : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          <div className="flex justify-center gap-3">
            {loadError ? (
              <button
                type="button"
                onClick={() => router.refresh()}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-foreground transition hover:opacity-90"
              >
                Coba Lagi
              </button>
            ) : warehouses.length > 0 ? (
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
            ) : (
              <Link
                href="/kelola-warehouse/create"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-foreground transition hover:opacity-90"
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
