"use client";

import {
  Building2,
  DollarSign,
  Filter,
  Package,
  Plus,
  Search,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import MaterialBranchFilter from "@/app/kelola-material/MaterialBranchFilter";
import { formatCurrency } from "@/lib/utils/format";
import type { Product } from "@/types/product";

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
            onChange={(e) => setSearchQuery(e.target.value)}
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
            onChange={(e) => setStatusFilter(e.target.value)}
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
            onChange={(e) => setSortBy(e.target.value)}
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

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product._id}
            className="bg-background border border-card-border rounded-3xl p-6 transition hover:border-primary/50"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Package className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">
                    {product.nama}
                  </h3>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                      product.aktif
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>
            </div>

            {/* SKU */}
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-4 h-4 text-text-secondary" />
              <span className="text-sm font-medium text-foreground">
                SKU: {product.kodeSku}
              </span>
            </div>

            {/* Branch Info */}
            <div className="bg-primary/5 p-3 rounded-2xl mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-text-secondary" />
                <span className="text-sm font-medium text-foreground">
                  Cabang
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {product.cabangId.namaCabang}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {product.cabangId.kodeCabang}
              </p>
            </div>

            {/* Description */}
            <div className="mb-4">
              <p className="text-sm text-text-secondary line-clamp-2">
                {product.deskripsi}
              </p>
            </div>

            {/* Price & Unit */}
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Satuan</span>
                <span className="text-sm font-semibold text-foreground">
                  {product.satuan}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-card-border">
                <span className="text-sm font-medium text-foreground flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Harga Jual
                </span>
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(product.hargaJual)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-card-border flex gap-2">
              <Link
                href={`/kelola-material/${product._id}/detail`}
                className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
              >
                Detail
              </Link>
              <Link
                href={`/kelola-material/${product._id}/update`}
                className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
              >
                Ubah
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border mt-6">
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
