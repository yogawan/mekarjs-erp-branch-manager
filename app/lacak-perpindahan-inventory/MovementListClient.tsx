"use client";

import {
  AlertCircle,
  ArrowRight,
  Calendar,
  FileText,
  Filter,
  Package,
  Search,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { InventoryMovement } from "@/types/inventoryMovement";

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

  const isFiltersActive = searchQuery || filterType || sortBy !== "newest";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterType("");
    setSortBy("newest");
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
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">
                Total Perpindahan
              </p>
              <p className="text-2xl font-bold text-foreground">
                {filteredMovements.length}
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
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
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">Produk Berbeda</p>
              <p className="text-2xl font-bold text-primary">
                {
                  new Set(
                    filteredMovements.map((movement) => movement.produkId._id),
                  ).size
                }
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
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
          </div>

          <div className="flex flex-col xl:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari produk, SKU, atau nama gudang..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
                  onChange={(e) => setFilterType(e.target.value)}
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
                  onChange={(e) => setSortBy(e.target.value)}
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
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMovements.map((movement) => (
            <div
              key={movement._id}
              className="bg-background border border-card-border rounded-3xl p-6 transition hover:border-primary/50"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Package className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">
                    {movement.produkId.nama}
                  </h3>
                  <p className="text-xs text-text-secondary">
                    SKU: {movement.produkId.kodeSku}
                  </p>
                  <span className="inline-block mt-1 px-2 py-1 bg-primary/20 text-foreground rounded-full text-xs font-medium border border-primary/30">
                    {movement.tipe}
                  </span>
                </div>
              </div>

              <div className="bg-primary/10 p-3 rounded-2xl mb-4 border border-card-border">
                <p className="text-xs text-text-secondary mb-1">Jumlah</p>
                <p className="text-lg font-bold text-foreground">
                  {movement.jumlah} {movement.produkId.satuan}
                </p>
              </div>

              {movement.tipe === "TRANSFER" ? (
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Warehouse className="w-4 h-4 text-primary" />
                        <p className="text-xs text-primary font-medium">Dari</p>
                      </div>
                      <p className="font-semibold text-sm text-foreground">
                        {movement.gudangAsalId?.nama || "-"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {movement.gudangAsalId?.kode || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <ArrowRight className="w-5 h-5 text-text-muted" />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Warehouse className="w-4 h-4 text-primary" />
                        <p className="text-xs text-primary font-medium">Ke</p>
                      </div>
                      <p className="font-semibold text-sm text-foreground">
                        {movement.gudangTujuanId?.nama || "-"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {movement.gudangTujuanId?.kode || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-4 bg-primary/10 p-3 rounded-2xl border border-primary/30">
                  <div className="flex items-center gap-2 mb-1">
                    <Warehouse className="w-4 h-4 text-primary" />
                    <p className="text-xs text-primary font-medium">Gudang</p>
                  </div>
                  <p className="font-semibold text-sm text-foreground">
                    {movement.gudangId?.nama || "-"}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {movement.gudangId?.kode || "-"}
                  </p>
                </div>
              )}

              {movement.catatan && (
                <div className="bg-background p-3 rounded-2xl mb-4 border border-card-border">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-text-secondary" />
                    <p className="text-xs text-text-secondary font-medium">
                      Catatan
                    </p>
                  </div>
                  <p className="text-sm text-foreground">{movement.catatan}</p>
                </div>
              )}

              <div className="pt-3 border-t border-card-border mb-4">
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(movement.createdAt)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-card-border flex gap-2">
                <Link
                  href={`/lacak-perpindahan-inventory/${movement._id}/detail`}
                  className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
                >
                  Detail
                </Link>
                <Link
                  href={`/lacak-perpindahan-inventory/${movement._id}/update`}
                  className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/75 transition text-sm font-medium"
                >
                  Ubah
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
