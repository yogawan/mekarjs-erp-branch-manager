"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Search,
  Warehouse,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Warehouse as WarehouseEntity } from "@/types/warehouse";

const ITEMS_PER_PAGE = 10;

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
  const [currentPage, setCurrentPage] = useState(1);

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

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWarehouses.length / ITEMS_PER_PAGE),
  );
  const paginatedWarehouses = filteredWarehouses.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const startIndex =
    filteredWarehouses.length === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredWarehouses.length,
  );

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
            <div className="flex items-center justify-between gap-3 rounded-3xl border border-card-border bg-background p-5">
              <div>
                <p className="text-sm text-text-secondary">Total Warehouse</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {filteredWarehouses.length}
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
            <div className="flex items-center justify-between gap-3 rounded-3xl border border-card-border bg-background p-5">
              <div>
                <p className="text-sm text-text-secondary">Lokasi Berbeda</p>
                <p className="mt-1 text-2xl font-bold text-blue-600">
                  {
                    new Set(
                      filteredWarehouses.map(
                        (warehouse) => warehouse.alamat || "Tanpa alamat",
                      ),
                    ).size
                  }
                </p>
              </div>
              <div className="rounded-2xl p-3 bg-blue-100 text-blue-600">
                <MapPin className="h-5 w-5" />
              </div>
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
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
              />
            </div>
            <div className="relative min-w-[200px]">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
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
        <>
          <div className="overflow-hidden rounded-3xl border border-card-border bg-background">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-card-border">
                <thead className="bg-background">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Warehouse
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Alamat
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Deskripsi
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {paginatedWarehouses.map((warehouse) => (
                    <tr
                      key={warehouse._id}
                      className="transition hover:bg-primary/5"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-foreground">
                          {warehouse.nama}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                          {warehouse.kode}
                        </span>
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <p className="truncate text-sm text-text-secondary">
                          {warehouse.alamat ||
                            "Alamat warehouse belum tersedia"}
                        </p>
                      </td>
                      <td className="max-w-[260px] px-5 py-4">
                        <p className="truncate text-sm text-text-secondary">
                          {warehouse.deskripsi ||
                            "Belum ada deskripsi warehouse"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/kelola-warehouse/${warehouse._id}/detail`}
                            className="rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/kelola-warehouse/${warehouse._id}/update`}
                            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary/75"
                          >
                            Ubah
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl border border-card-border bg-background p-6 sm:flex-row">
            <div className="text-sm text-text-secondary">
              Menampilkan {startIndex} - {endIndex} dari{" "}
              {filteredWarehouses.length} data
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                className="rounded-full border border-card-border p-2 text-foreground transition hover:bg-card-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="hidden gap-1 sm:flex">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      type="button"
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        page === currentPage
                          ? "bg-primary text-black"
                          : "border border-card-border text-foreground hover:bg-card-bg"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage === totalPages}
                className="rounded-full border border-card-border p-2 text-foreground transition hover:bg-card-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-3xl border border-card-border bg-background py-12 text-center">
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
                  setCurrentPage(1);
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
