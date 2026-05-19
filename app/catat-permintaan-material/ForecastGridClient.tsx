"use client";

import {
  AlertCircle,
  BarChart3,
  Calendar,
  Filter,
  Package,
  Plus,
  Search,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/utils/format";
import type { InventoryForecast } from "@/types/forecast";

interface ForecastGridClientProps {
  initialForecasts: InventoryForecast[];
  loadError?: string | null;
}

export default function ForecastGridClient({
  initialForecasts,
  loadError = null,
}: ForecastGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [periodeFilter, setPeriodeFilter] = useState("all");

  const filteredForecasts = useMemo(() => {
    let result = [...initialForecasts];

    // Filter by periode
    if (periodeFilter !== "all") {
      result = result.filter((f) => f.periode === periodeFilter);
    }

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (f) =>
          f.produkId?.nama?.toLowerCase().includes(lowerQuery) ||
          f.produkId?.kodeSku?.toLowerCase().includes(lowerQuery) ||
          f.gudangId?.nama?.toLowerCase().includes(lowerQuery) ||
          f.gudangId?.kode?.toLowerCase().includes(lowerQuery),
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "highest_demand":
          return b.permintaanDiprediksi - a.permintaanDiprediksi;
        case "lowest_demand":
          return a.permintaanDiprediksi - b.permintaanDiprediksi;
        case "need_restock": {
          // Items that need restock come first
          const aNeedRestock = a.permintaanDiprediksi > a.stokSaatIni ? -1 : 1;
          const bNeedRestock = b.permintaanDiprediksi > b.stokSaatIni ? -1 : 1;
          return aNeedRestock - bNeedRestock;
        }
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialForecasts, searchQuery, sortBy, periodeFilter]);

  // Get period badge
  const getPeriodBadge = (periode: string) => {
    const badges: Record<string, string> = {
      harian: "bg-blue-100 text-blue-800",
      mingguan: "bg-green-100 text-green-800",
      bulanan: "bg-purple-100 text-purple-800",
    };
    return badges[periode] ?? "bg-gray-100 text-gray-800";
  };

  const isStockSufficient = (current: number, predicted: number) =>
    current >= predicted;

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

        {/* Periode Filter */}
        <div className="relative min-w-[170px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={periodeFilter}
            onChange={(e) => setPeriodeFilter(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="all">Semua Periode</option>
            <option value="harian">Harian</option>
            <option value="mingguan">Mingguan</option>
            <option value="bulanan">Bulanan</option>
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
            <option value="highest_demand">Permintaan Tertinggi</option>
            <option value="lowest_demand">Permintaan Terendah</option>
            <option value="need_restock">Perlu Restock Dulu</option>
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
        Menampilkan {filteredForecasts.length} data permintaan
      </p>

      {/* Forecasts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredForecasts.map((forecast) => (
          <div
            key={forecast._id}
            className="bg-background border border-card-border rounded-3xl p-6 transition hover:border-primary/50"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">
                    {forecast.produkId?.nama || "Produk Umum"}
                  </h3>
                  {forecast.produkId?.kodeSku && (
                    <p className="text-xs text-text-muted mt-0.5">
                      {forecast.produkId.kodeSku}
                    </p>
                  )}
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${getPeriodBadge(forecast.periode)}`}
                  >
                    {forecast.periode.charAt(0).toUpperCase() +
                      forecast.periode.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Warehouse Info */}
            {forecast.gudangId && (
              <div className="bg-primary/5 p-3 rounded-2xl mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Warehouse className="w-4 h-4 text-text-secondary" />
                  <span className="text-sm font-medium text-foreground">
                    Gudang
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {forecast.gudangId.nama}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {forecast.gudangId.kode}
                </p>
              </div>
            )}

            {/* Stock & Demand Info */}
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary flex items-center gap-1">
                  <Package className="w-4 h-4" />
                  Stok Saat Ini
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {forecast.stokSaatIni}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-card-border">
                <span className="text-sm font-medium text-foreground flex items-center gap-1">
                  <BarChart3 className="w-4 h-4" />
                  Permintaan Diprediksi
                </span>
                <span className="text-lg font-bold text-primary">
                  {forecast.permintaanDiprediksi}
                </span>
              </div>
            </div>

            {/* Stock Status */}
            <div className="mb-4">
              {isStockSufficient(
                forecast.stokSaatIni,
                forecast.permintaanDiprediksi,
              ) ? (
                <div className="flex items-center gap-2 p-2 bg-primary dark:bg-primary/20 rounded-lg">
                  <Package className="w-4 h-4 text-white dark:text-primary" />
                  <span className="text-sm text-white dark:text-primary font-medium">
                    Stok mencukupi
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-red-800 dark:text-red-300 font-medium">
                    Perlu restock (
                    {forecast.permintaanDiprediksi - forecast.stokSaatIni} unit)
                  </span>
                </div>
              )}
            </div>

            {/* Prediction Date */}
            <div className="flex items-center gap-2 text-xs text-text-muted mb-4">
              <Calendar className="w-3 h-3" />
              <span>
                Prediksi untuk: {formatDate(forecast.tanggalPrediksi)}
              </span>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-card-border flex gap-2">
              <Link
                href={`/catat-permintaan-material/${forecast._id}/detail`}
                className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
              >
                Detail
              </Link>
              <Link
                href={`/catat-permintaan-material/${forecast._id}/update`}
                className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
              >
                Ubah
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredForecasts.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border mt-6">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {loadError
              ? "Data forecast belum dapat dimuat"
              : initialForecasts.length === 0
                ? "Belum ada data permintaan"
                : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {loadError
              ? "Periksa kembali sesi Anda atau coba muat ulang halaman beberapa saat lagi"
              : initialForecasts.length === 0
                ? "Tambahkan catatan permintaan material pertama Anda"
                : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          {!loadError && initialForecasts.length === 0 && (
            <Link
              href="/catat-permintaan-material/create"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Catat Permintaan Baru
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
