"use client";

import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  Package,
  Plus,
  Search,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/utils/format";
import type { InventoryForecast } from "@/types/forecast";

const ITEMS_PER_PAGE = 10;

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
  const [currentPage, setCurrentPage] = useState(1);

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

  const totalPages = Math.max(
    1,
    Math.ceil(filteredForecasts.length / ITEMS_PER_PAGE),
  );
  const paginatedForecasts = filteredForecasts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const startIndex =
    filteredForecasts.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredForecasts.length,
  );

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
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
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
            onChange={(e) => {
              setPeriodeFilter(e.target.value);
              setCurrentPage(1);
            }}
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
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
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

      {/* Forecasts Table */}
      {filteredForecasts.length > 0 && (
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
                      Stok Saat Ini
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Permintaan Diprediksi
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Status Stok
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Prediksi Untuk
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {paginatedForecasts.map((forecast) => (
                    <tr
                      key={forecast._id}
                      className="transition hover:bg-primary/5"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-foreground">
                          {forecast.produkId?.nama || "Produk Umum"}
                        </p>
                        {forecast.produkId?.kodeSku && (
                          <p className="text-xs text-text-muted mt-0.5">
                            {forecast.produkId.kodeSku}
                          </p>
                        )}
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getPeriodBadge(forecast.periode)}`}
                        >
                          {forecast.periode.charAt(0).toUpperCase() +
                            forecast.periode.slice(1)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {forecast.gudangId ? (
                          <>
                            <p className="text-sm font-medium text-foreground">
                              {forecast.gudangId.nama}
                            </p>
                            <p className="mt-1 text-xs text-text-secondary">
                              {forecast.gudangId.kode}
                            </p>
                          </>
                        ) : (
                          <span className="text-sm text-text-muted">-</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right text-sm text-foreground">
                        {forecast.stokSaatIni}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-primary">
                        {forecast.permintaanDiprediksi}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        {isStockSufficient(
                          forecast.stokSaatIni,
                          forecast.permintaanDiprediksi,
                        ) ? (
                          <div className="inline-flex items-center gap-2 rounded-lg bg-primary px-2 py-1 dark:bg-primary/20">
                            <Package className="w-4 h-4 text-white dark:text-primary" />
                            <span className="text-sm font-medium text-white dark:text-primary">
                              Stok mencukupi
                            </span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-2 py-1 dark:bg-red-900/20">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-red-800 dark:text-red-300">
                              Perlu restock (
                              {forecast.permintaanDiprediksi -
                                forecast.stokSaatIni}{" "}
                              unit)
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-text-muted">
                        {formatDate(forecast.tanggalPrediksi)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/catat-permintaan-material/${forecast._id}/detail`}
                            className="rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/catat-permintaan-material/${forecast._id}/update`}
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
              {filteredForecasts.length} data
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
      {filteredForecasts.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border">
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
