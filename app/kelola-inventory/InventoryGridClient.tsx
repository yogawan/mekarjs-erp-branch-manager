"use client";

import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Package,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Inventory } from "@/types/inventory";

const ITEMS_PER_PAGE = 10;

interface InventoryGridClientProps {
  initialInventories: Inventory[];
}

const getStockStatus = (jumlah: number, stokMinimum: number) => {
  if (jumlah <= stokMinimum) return "danger";
  if (jumlah <= stokMinimum * 2) return "warning";
  return "safe";
};

export default function InventoryGridClient({
  initialInventories,
}: InventoryGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredInventories = useMemo(() => {
    let result = [...initialInventories];

    // Filter by stock status
    if (statusFilter !== "all") {
      result = result.filter((inv) => {
        const status = getStockStatus(inv.jumlah, inv.stokMinimum);
        return status === statusFilter;
      });
    }

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (inv) =>
          inv.produkId?.nama?.toLowerCase().includes(lowerQuery) ||
          inv.produkId?.kodeSku?.toLowerCase().includes(lowerQuery) ||
          inv.gudangId?.nama?.toLowerCase().includes(lowerQuery) ||
          inv.gudangId?.kode?.toLowerCase().includes(lowerQuery),
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "highest_stock":
          return b.jumlah - a.jumlah;
        case "lowest_stock":
          return a.jumlah - b.jumlah;
        case "critical":
          // Items closest to/below minimum come first
          return a.jumlah / a.stokMinimum - b.jumlah / b.stokMinimum;
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialInventories, searchQuery, statusFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredInventories.length / ITEMS_PER_PAGE),
  );
  const paginatedInventories = filteredInventories.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const startIndex =
    filteredInventories.length === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredInventories.length,
  );

  return (
    <div>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama produk, SKU, atau gudang..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-4 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        {/* Status Filter */}
        <div className="relative min-w-[180px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <AlertTriangle className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-10 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="all">Semua Status</option>
            <option value="safe">Stok Aman</option>
            <option value="warning">Stok Menipis</option>
            <option value="danger">Perlu Restock</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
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

        {/* Sort */}
        <div className="relative min-w-[200px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Filter className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-10 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="highest_stock">Stok Tertinggi</option>
            <option value="lowest_stock">Stok Terendah</option>
            <option value="critical">Kritis Dulu</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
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

      {/* Results Count */}
      <p className="text-sm text-text-secondary mb-4">
        Menampilkan {filteredInventories.length} data inventory
      </p>

      {/* Inventories Table */}
      {filteredInventories.length > 0 && (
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
                      Gudang
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Jumlah Stok
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Stok Minimum
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Status Stok
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {paginatedInventories.map((inventory) => {
                    const status = getStockStatus(
                      inventory.jumlah,
                      inventory.stokMinimum,
                    );
                    const stockPercentage = Math.min(
                      (inventory.jumlah / (inventory.stokMinimum * 3)) * 100,
                      100,
                    );
                    const statusBarColor =
                      status === "danger"
                        ? "bg-red-500"
                        : status === "warning"
                          ? "bg-orange-500"
                          : "bg-green-500";
                    const statusLabel =
                      status === "danger"
                        ? "Perlu restock segera"
                        : status === "warning"
                          ? "Stok menipis"
                          : "Stok aman";

                    return (
                      <tr
                        key={inventory._id}
                        className="transition hover:bg-primary/5"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-foreground">
                            {inventory.produkId?.nama ||
                              "Produk Tidak Tersedia"}
                          </p>
                          <p className="text-xs text-text-muted mt-0.5">
                            {inventory.produkId?.kodeSku}
                          </p>
                          {status === "danger" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-800 rounded-full text-xs font-medium mt-1">
                              <AlertTriangle className="w-3 h-3" />
                              Stok Rendah
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-foreground">
                            {inventory.gudangId.nama}
                          </p>
                          <p className="mt-1 text-xs text-text-secondary">
                            {inventory.gudangId.kode}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-foreground">
                          {inventory.jumlah}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-semibold text-orange-600">
                          {inventory.stokMinimum}
                        </td>
                        <td className="px-5 py-4">
                          <div className="w-full min-w-[140px] bg-card-border rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${statusBarColor}`}
                              style={{ width: `${stockPercentage}%` }}
                            />
                          </div>
                          <p className="text-xs text-text-muted mt-1">
                            {statusLabel}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/kelola-inventory/${inventory._id}/detail`}
                              className="rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5"
                            >
                              Detail
                            </Link>
                            <Link
                              href={`/kelola-inventory/${inventory._id}/update`}
                              className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary/75"
                            >
                              Ubah
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl border border-card-border bg-background p-6 sm:flex-row">
            <div className="text-sm text-text-secondary">
              Menampilkan {startIndex} - {endIndex} dari{" "}
              {filteredInventories.length} data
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

      {/* Empty State */}
      {filteredInventories.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {initialInventories.length === 0
              ? "Belum ada inventory"
              : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {initialInventories.length === 0
              ? "Tambahkan inventory pertama Anda"
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          {initialInventories.length === 0 && (
            <Link
              href="/kelola-inventory/create"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Inventory
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
