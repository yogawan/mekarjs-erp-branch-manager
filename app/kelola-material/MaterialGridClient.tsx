"use client";

import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Package,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import MaterialBranchFilter from "@/app/kelola-material/MaterialBranchFilter";
import { formatCurrency } from "@/lib/utils/format";
import type { Product } from "@/types/product";

const ITEMS_PER_PAGE = 10;

interface MaterialBranchOption {
  _id: string;
  namaCabang: string;
  kodeCabang: string;
}

interface MaterialGridClientProps {
  initialProducts: Product[];
  branches: MaterialBranchOption[];
  selectedBranchId: string;
  shouldShowBranchFilter: boolean;
}

export default function MaterialGridClient({
  initialProducts,
  branches,
  selectedBranchId,
  shouldShowBranchFilter,
}: MaterialGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by status
    if (statusFilter === "aktif") {
      result = result.filter((p) => p.aktif);
    } else if (statusFilter === "nonaktif") {
      result = result.filter((p) => !p.aktif);
    }

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.nama.toLowerCase().includes(lowerQuery) ||
          p.kodeSku.toLowerCase().includes(lowerQuery) ||
          p.deskripsi.toLowerCase().includes(lowerQuery) ||
          p.cabangId.namaCabang.toLowerCase().includes(lowerQuery),
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "highest_price":
          return b.hargaJual - a.hargaJual;
        case "lowest_price":
          return a.hargaJual - b.hargaJual;
        case "name_asc":
          return a.nama.localeCompare(b.nama);
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialProducts, searchQuery, statusFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const startIndex =
    filteredProducts.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredProducts.length,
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
            placeholder="Cari nama, SKU, deskripsi, atau cabang..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        {/* Status Filter */}
        <div className="relative min-w-[170px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Package className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="all">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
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
            className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="name_asc">Nama A–Z</option>
            <option value="highest_price">Harga Tertinggi</option>
            <option value="lowest_price">Harga Terendah</option>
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

        {shouldShowBranchFilter && (
          <MaterialBranchFilter
            branches={branches}
            selectedBranchId={selectedBranchId}
          />
        )}
      </div>

      {/* Results Count */}
      <p className="text-sm text-text-secondary mb-4">
        Menampilkan {filteredProducts.length} data material
      </p>

      {/* Products Table */}
      {filteredProducts.length > 0 && (
        <>
          <div className="overflow-hidden rounded-3xl border border-card-border bg-background">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-card-border">
                <thead className="bg-background">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Material
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      SKU
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Cabang
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Deskripsi
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Satuan
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Harga Jual
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {paginatedProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-primary/5"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-foreground">
                          {product.nama}
                        </p>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                            product.aktif
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.aktif ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-foreground">
                        {product.kodeSku}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-foreground">
                          {product.cabangId.namaCabang}
                        </p>
                        <p className="mt-1 text-xs text-text-secondary">
                          {product.cabangId.kodeCabang}
                        </p>
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <p className="truncate text-sm text-text-secondary">
                          {product.deskripsi}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-foreground">
                        {product.satuan}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-primary">
                        {formatCurrency(product.hargaJual)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/kelola-material/${product._id}/detail`}
                            className="rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/kelola-material/${product._id}/update`}
                            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-yellow-600"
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
              {filteredProducts.length} data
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
      {filteredProducts.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {initialProducts.length === 0
              ? selectedBranchId
                ? "Tidak ada material untuk cabang ini"
                : "Belum ada material"
              : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {initialProducts.length === 0
              ? selectedBranchId
                ? "Pilih cabang lain atau hapus filter untuk melihat material dari cabang lain."
                : "Tambahkan material pertama Anda."
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          {initialProducts.length === 0 && (
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {selectedBranchId && (
                <Link
                  href="/kelola-material"
                  className="inline-flex items-center gap-2 border border-card-border px-6 py-3 rounded-full text-foreground transition hover:bg-primary/5"
                >
                  Tampilkan Semua Cabang
                </Link>
              )}
              <Link
                href="/kelola-material/create"
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-yellow-600 transition"
              >
                <Plus className="w-5 h-5" />
                Tambah Material
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
