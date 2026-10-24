"use client";

import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  Package,
  Search,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { InventoryMovement } from "@/types/inventoryMovement";

const ITEMS_PER_PAGE = 10;

interface Props {
  initialMovements: InventoryMovement[];
  loadError?: string | null;
}

export default function MovementListClient({
  initialMovements,
  loadError,
}: Props) {
  const router = useRouter();
  const movements = initialMovements;

  // Search, Filter, and Sort states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState(""); // "" means All
  const [sortBy, setSortBy] = useState("newest"); // "newest", "oldest", "qty_desc", "qty_asc"
  const [currentPage, setCurrentPage] = useState(1);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredMovements = useMemo(() => {
    let result = [...movements];

    // Filter by Type
    if (filterType) {
      result = result.filter((m) => m.tipe === filterType);
    }

    // Filter by Search (Product Name, SKU, or Warehouse Name)
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter((m) => {
        const matchProduct =
          m.produkId?.nama?.toLowerCase().includes(query) ||
          m.produkId?.kodeSku?.toLowerCase().includes(query);

        const matchWarehouse =
          m.gudangId?.nama?.toLowerCase().includes(query) ||
          m.gudangId?.kode?.toLowerCase().includes(query);

        const matchTransfer =
          m.gudangAsalId?.nama?.toLowerCase().includes(query) ||
          m.gudangAsalId?.kode?.toLowerCase().includes(query) ||
          m.gudangTujuanId?.nama?.toLowerCase().includes(query) ||
          m.gudangTujuanId?.kode?.toLowerCase().includes(query);

        return matchProduct || matchWarehouse || matchTransfer;
      });
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "qty_desc":
          return b.jumlah - a.jumlah;
        case "qty_asc":
          return a.jumlah - b.jumlah;
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [movements, filterType, searchQuery, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMovements.length / ITEMS_PER_PAGE),
  );
  const paginatedMovements = filteredMovements.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const startIndex =
    filteredMovements.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredMovements.length,
  );

  const isFiltersActive = searchQuery || filterType || sortBy !== "newest";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterType("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {loadError && (
        <div className="flex items-start gap-3 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">
              Gagal memuat perpindahan inventory
            </p>
            <p className="mt-1 text-sm text-red-700">{loadError}</p>
          </div>
        </div>
      )}

      {movements.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
              <div>
                <p className="text-text-secondary text-sm mb-1">
                  Total Perpindahan
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {filteredMovements.length}
                </p>
              </div>
              <Image
                src="/Total Catatan.png"
                alt=""
                width={64}
                height={64}
                className="h-16 w-16 object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
              <div>
                <p className="text-text-secondary text-sm mb-1">
                  Total Kuantitas
                </p>
                <p className="text-2xl font-bold text-primary">
                  {filteredMovements.reduce(
                    (sum, movement) => sum + movement.jumlah,
                    0,
                  )}
                </p>
              </div>
              <Image
                src="/Rata-rata Permintaan.png"
                alt=""
                width={64}
                height={64}
                className="h-16 w-16 object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
              <div>
                <p className="text-text-secondary text-sm mb-1">
                  Produk Berbeda
                </p>
                <p className="text-2xl font-bold text-primary">
                  {
                    new Set(
                      filteredMovements.map(
                        (movement) => movement.produkId._id,
                      ),
                    ).size
                  }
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
                <p className="text-text-secondary text-sm mb-1">
                  Gudang Terlibat
                </p>
                <p className="text-2xl font-bold text-primary">
                  {
                    new Set(
                      filteredMovements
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
              <Image
                src="/Total Pemasok.png"
                alt=""
                width={64}
                height={64}
                className="h-16 w-16 object-contain"
              />
            </div>
          </div>

          <div className="flex flex-col xl:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari produk, SKU, atau nama gudang..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative min-w-[200px]">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Filter className="w-5 h-5 text-gray-400" />
                </div>
                <select
                  value={filterType}
                  onChange={(e) => {
                    setFilterType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
                >
                  <option value="">Semua Tipe</option>
                  <option value="MASUK">Masuk</option>
                  <option value="KELUAR">Keluar</option>
                  <option value="TRANSFER">Transfer</option>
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
                  <option value="qty_desc">Kuantitas Terbanyak</option>
                  <option value="qty_asc">Kuantitas Sedikit</option>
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
          </div>
        </>
      )}

      {filteredMovements.length === 0 ? (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {loadError
              ? "Gagal memuat perpindahan inventory"
              : isFiltersActive
                ? "Data tidak ditemukan"
                : "Belum ada perpindahan inventory"}
          </h3>
          <p className="text-text-secondary mb-6">
            {loadError
              ? loadError
              : isFiltersActive
                ? "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"
                : "Data perpindahan barang akan muncul di sini"}
          </p>
          {loadError ? (
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white transition hover:bg-yellow-600"
            >
              Coba Lagi
            </button>
          ) : isFiltersActive ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 border border-card-border px-6 py-3 rounded-xl text-foreground transition hover:bg-card-bg"
            >
              Reset Filter
            </button>
          ) : null}
          {!loadError && !isFiltersActive && movements.length === 0 && (
            <Link
              href="/lacak-perpindahan-inventory/create"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white transition hover:bg-yellow-600"
            >
              Catat Perpindahan Barang
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-3xl border border-card-border bg-background">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-card-border">
                <thead className="bg-background">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Produk
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Tipe
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Jumlah
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Gudang
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Catatan
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Tanggal
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {paginatedMovements.map((movement) => (
                    <tr
                      key={movement._id}
                      className="transition hover:bg-primary/5"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-foreground">
                          {movement.produkId.nama}
                        </p>
                        <p className="mt-0.5 text-xs text-text-secondary">
                          {movement.produkId.kodeSku}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-block rounded-full border border-primary/30 bg-primary/20 px-2 py-0.5 text-xs font-medium text-foreground">
                          {movement.tipe}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-foreground">
                        {movement.jumlah} {movement.produkId.satuan}
                      </td>
                      <td className="px-5 py-4">
                        {movement.tipe === "TRANSFER" ? (
                          <div className="flex items-center gap-2 text-sm">
                            <div>
                              <p className="font-medium text-foreground">
                                {movement.gudangAsalId?.nama || "-"}
                              </p>
                              <p className="text-xs text-text-secondary">
                                {movement.gudangAsalId?.kode || "-"}
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 shrink-0 text-text-muted" />
                            <div>
                              <p className="font-medium text-foreground">
                                {movement.gudangTujuanId?.nama || "-"}
                              </p>
                              <p className="text-xs text-text-secondary">
                                {movement.gudangTujuanId?.kode || "-"}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-foreground">
                              {movement.gudangId?.nama || "-"}
                            </p>
                            <p className="mt-0.5 text-xs text-text-secondary">
                              {movement.gudangId?.kode || "-"}
                            </p>
                          </>
                        )}
                      </td>
                      <td className="max-w-[200px] px-5 py-4">
                        <p className="truncate text-sm text-text-secondary">
                          {movement.catatan || "-"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-text-muted">
                        {formatDate(movement.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/lacak-perpindahan-inventory/${movement._id}/detail`}
                            className="rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/lacak-perpindahan-inventory/${movement._id}/update`}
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
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-card-border bg-background p-6 sm:flex-row">
            <div className="text-sm text-text-secondary">
              Menampilkan {startIndex} - {endIndex} dari{" "}
              {filteredMovements.length} data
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
      )}
    </div>
  );
}
