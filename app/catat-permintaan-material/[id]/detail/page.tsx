// @/app/catat-permintaan-material/[id]/detail/page.tsx
"use client";
import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Calendar,
  Hash,
  Package,
  Tag,
  Trash2,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import {
  deleteInventoryForecast,
  getInventoryForecastById,
} from "@/lib/actions/forecast";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { InventoryForecast } from "@/types/forecast";

interface PageProps {
  params: Promise<{ id: string }>;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export default function DetailPermintaanPage({ params }: PageProps) {
  const router = useRouter();
  const [forecast, setForecast] = useState<InventoryForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const { id } = await params;
        const response = await getInventoryForecastById(id);
        setForecast(response.data);
      } catch (fetchError) {
        setError(
          getErrorMessage(fetchError, "Gagal memuat detail permintaan produk"),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchForecast();
  }, [params]);

  const handleDelete = async () => {
    if (!forecast || deleting) {
      return;
    }

    const isConfirmed = window.confirm(
      `Hapus forecast untuk "${forecast.produkId?.nama || "produk ini"}"?`,
    );

    if (!isConfirmed) {
      return;
    }

    setError(null);
    setDeleting(true);

    try {
      await deleteInventoryForecast(forecast._id);
      router.push("/catat-permintaan-material");
      router.refresh();
    } catch (deleteError) {
      setError(
        getErrorMessage(deleteError, "Gagal menghapus forecast inventori"),
      );
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Icon
              icon="eos-icons:three-dots-loading"
              className="text-primary mx-auto mb-4"
              width={200}
              height={200}
            />
          </div>
        </main>
      </div>
    );
  }

  if (!forecast) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="mb-6">
            <Link
              href="/catat-permintaan-material"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Permintaan</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Permintaan Produk
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap prediksi permintaan produk
            </p>
          </div>

          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">
                  Gagal memuat detail forecast
                </p>
                <p className="mt-2 text-sm text-red-700">
                  {error || "Data forecast tidak tersedia"}
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Check if stock is sufficient
  const isStockSufficient =
    forecast.stokSaatIni >= forecast.permintaanDiprediksi;
  const stockDifference = forecast.permintaanDiprediksi - forecast.stokSaatIni;

  // Get period badge
  const getPeriodBadge = (periode: string) => {
    const badges = {
      harian: "bg-blue-100 text-blue-800",
      mingguan: "bg-green-100 text-green-800",
      bulanan: "bg-purple-100 text-purple-800",
    };
    return (
      badges[periode as keyof typeof badges] || "bg-gray-100 text-gray-800"
    );
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/catat-permintaan-material"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Permintaan</span>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">
            Detail Permintaan Produk
          </h1>
          <p className="text-text-secondary mt-1">
            Informasi lengkap prediksi permintaan produk
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Terjadi kesalahan</p>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Info Card */}
            <div className="bg-background border border-card-border rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Produk
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Nama Produk</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {forecast.produkId?.nama || "Produk Umum"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-text-secondary">Kode SKU</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Tag className="w-4 h-4 text-text-muted" />
                      <p className="text-sm font-medium text-text-secondary">
                        {forecast.produkId?.kodeSku || "-"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary">Satuan</p>
                    <p className="text-sm font-medium text-text-secondary mt-1">
                      {forecast.produkId?.satuan || "-"}
                    </p>
                  </div>
                </div>
                {forecast.produkId?.deskripsi && (
                  <div>
                    <p className="text-sm text-text-secondary">Deskripsi</p>
                    <p className="text-sm text-text-secondary mt-1">
                      {forecast.produkId.deskripsi}
                    </p>
                  </div>
                )}
                {forecast.produkId?.hargaJual && (
                  <div>
                    <p className="text-sm text-text-secondary">Harga Jual</p>
                    <p className="text-base font-semibold text-foreground mt-1">
                      {formatCurrency(forecast.produkId.hargaJual)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Warehouse Info Card */}
            <div className="bg-background border border-card-border rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Warehouse className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Gudang
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Nama Gudang</p>
                  <p className="text-base font-medium text-foreground mt-1">
                    {forecast.gudangId?.nama || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Kode Gudang</p>
                  <p className="text-sm text-text-secondary mt-1">
                    {forecast.gudangId?.kode || "-"}
                  </p>
                </div>
                {forecast.gudangId?.alamat && (
                  <div>
                    <p className="text-sm text-text-secondary">Alamat</p>
                    <p className="text-sm text-text-secondary mt-1">
                      {forecast.gudangId.alamat}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Forecast Details Card */}
            <div className="bg-background border border-card-border rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Detail Prediksi
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Periode</p>
                  <div className="mt-1">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPeriodBadge(forecast.periode)}`}
                    >
                      {forecast.periode.charAt(0).toUpperCase() +
                        forecast.periode.slice(1)}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">
                    Tanggal Prediksi
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-4 h-4 text-text-muted" />
                    <p className="text-sm font-medium text-text-secondary">
                      {formatDate(forecast.tanggalPrediksi)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* Stock Card */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                <Hash className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Stok Saat Ini</h2>
              </div>
              <p className="text-4xl font-bold mb-2">{forecast.stokSaatIni}</p>
              <p className="text-blue-100 text-sm">
                {forecast.produkId?.satuan || "Unit"}
              </p>
            </div>

            {/* Demand Card */}
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Permintaan Diprediksi</h2>
              </div>
              <p className="text-4xl font-bold mb-2">
                {forecast.permintaanDiprediksi}
              </p>
              <p className="text-orange-100 text-sm">
                {forecast.produkId?.satuan || "Unit"}
              </p>
            </div>

            {/* Stock Status Card */}
            <div className="bg-background border border-card-border rounded-3xl p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Status Stok
              </h2>
              {isStockSufficient ? (
                <div className="flex items-start gap-3 p-4 bg-primary/10 rounded-2xl">
                  <Package className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">
                      Stok Mencukupi
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                      Stok saat ini dapat memenuhi permintaan yang diprediksi
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-2xl">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-900 dark:text-red-300">
                      Perlu Restock
                    </p>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                      Kekurangan {stockDifference}{" "}
                      {forecast.produkId?.satuan || "unit"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Timeline Card */}
            <div className="bg-background border border-card-border rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Timeline
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Dibuat
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(forecast.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Terakhir Diperbarui
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(forecast.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Link
                href={`/catat-permintaan-material/${forecast._id}/update`}
                className="flex w-full items-center justify-center rounded-full bg-primary px-4 py-3 font-medium text-white transition hover:bg-yellow-600"
              >
                Edit Forecast
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="w-full px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? "Menghapus..." : "Hapus Forecast"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
