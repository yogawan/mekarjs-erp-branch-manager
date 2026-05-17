"use client";

import {
  AlertTriangle,
  Filter,
  Package,
  Plus,
  Search,
  TrendingDown,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Inventory } from "@/types/inventory";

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
            onChange={(e) => setSearchQuery(e.target.value)}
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
            onChange={(e) => setStatusFilter(e.target.value)}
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
            onChange={(e) => setSortBy(e.target.value)}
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

      {/* Inventories Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredInventories.map((inventory) => {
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
            <div
              key={inventory._id}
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
                      {inventory.produkId?.nama || "Produk Tidak Tersedia"}
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      {inventory.produkId?.kodeSku}
                    </p>
                    {status === "danger" && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium mt-1">
                        <AlertTriangle className="w-3 h-3" />
                        Stok Rendah
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Warehouse Info */}
              <div className="bg-primary/5 p-3 rounded-2xl mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Warehouse className="w-4 h-4 text-text-secondary" />
                  <span className="text-sm font-medium text-foreground">
                    Gudang
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {inventory.gudangId.nama}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {inventory.gudangId.kode}
                </p>
              </div>

              {/* Stock Details */}
              <div className="space-y-3 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-text-secondary">
                    Jumlah Stok
                  </span>
                  <span className="text-lg font-bold text-foreground">
                    {inventory.jumlah}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-card-border">
                  <span className="text-sm font-medium text-foreground flex items-center gap-1">
                    <TrendingDown className="w-4 h-4" />
                    Stok Minimum
                  </span>
                  <span className="text-sm font-semibold text-orange-600">
                    {inventory.stokMinimum}
                  </span>
                </div>
              </div>

              {/* Stock Status Bar */}
              <div className="mb-4">
                <div className="w-full bg-card-border rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${statusBarColor}`}
                    style={{ width: `${stockPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-text-muted mt-1">{statusLabel}</p>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-card-border flex gap-2">
                <Link
                  href={`/kelola-inventory/${inventory._id}/detail`}
                  className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
                >
                  Detail
                </Link>
                <Link
                  href={`/kelola-inventory/${inventory._id}/update`}
                  className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/75 transition text-sm font-medium"
                >
                  Ubah
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredInventories.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border mt-6">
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
