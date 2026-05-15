"use client";

import {
  Building2,
  Calendar,
  DollarSign,
  Filter,
  Package,
  Plus,
  Search,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Purchase } from "@/types/purchase";

interface PurchaseGridClientProps {
  initialPurchases: Purchase[];
}

export default function PurchaseGridClient({
  initialPurchases,
}: PurchaseGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest, oldest, highest_price, lowest_price

  const filteredPurchases = useMemo(() => {
    let result = [...initialPurchases];

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (purchase) =>
          purchase.namaMaterial.toLowerCase().includes(lowerQuery) ||
          purchase.supplierId.namaPerusahaan.toLowerCase().includes(lowerQuery),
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
          return b.totalHarga - a.totalHarga;
        case "lowest_price":
          return a.totalHarga - b.totalHarga;
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialPurchases, searchQuery, sortBy]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama material atau supplier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-background border-2 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        {/* Filter/Sort */}
        <div className="relative min-w-[200px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Filter className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-background border-2 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="highest_price">Harga Tertinggi</option>
            <option value="lowest_price">Harga Terendah</option>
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

      {/* Results Count */}
      <p className="text-sm text-text-secondary mb-4">
        Menampilkan {filteredPurchases.length} data pembelian
      </p>

      {/* Purchases Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPurchases.map((purchase) => (
          <div
            key={purchase._id}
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
                    {purchase.namaMaterial}
                  </h3>
                  <span className="inline-block px-2 py-1 bg-primary/10 text-foreground rounded-full text-xs font-medium mt-1">
                    {purchase.unit}
                  </span>
                </div>
              </div>
            </div>

            {/* Supplier Info */}
            <div className="bg-primary/5 p-3 rounded-2xl mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-text-secondary" />
                <span className="text-sm font-medium text-foreground">
                  Supplier
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {purchase.supplierId.namaPerusahaan}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {purchase.supplierId.kontak}
              </p>
            </div>

            {/* Purchase Details */}
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Jumlah</span>
                <span className="text-sm font-semibold text-foreground">
                  {purchase.jumlah} {purchase.unit}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">
                  Harga per Unit
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {formatCurrency(purchase.hargaPerUnit)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-card-border">
                <span className="text-sm font-medium text-foreground flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Total Harga
                </span>
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(purchase.totalHarga)}
                </span>
              </div>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2 text-xs text-text-muted mb-4">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(purchase.createdAt)}</span>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-card-border flex gap-2">
              <Link
                href={`/catat-pembelian/${purchase._id}/detail`}
                className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/10 transition text-sm font-medium"
              >
                Detail
              </Link>
              <Link
                href={`/catat-pembelian/${purchase._id}/update`}
                className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
              >
                Ubah
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredPurchases.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border mt-6">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {initialPurchases.length === 0
              ? "Belum ada pembelian"
              : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {initialPurchases.length === 0
              ? "Tambahkan pembelian material pertama Anda"
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          {initialPurchases.length === 0 && (
            <Link
              href="/catat-pembelian/create"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Pembelian
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
