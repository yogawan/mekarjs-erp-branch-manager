import {
  AlertCircle,
  BarChart3,
  Calendar,
  Package,
  Plus,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getInventoryForecasts } from "@/lib/actions/forecast";
import { formatDate } from "@/lib/utils/format";
import type { InventoryForecast } from "@/types/forecast";

export default async function PrediksiPenjualanPage() {
  let forecasts: InventoryForecast[] = [];

  try {
    const response = await getInventoryForecasts();
    forecasts = response.data;
  } catch (_error) {
    redirect("/");
  }

  // Calculate stats
  const totalForecasts = forecasts.length;
  const totalCurrentStock = forecasts.reduce(
    (sum, f) => sum + f.stokSaatIni,
    0,
  );
  const totalPredictedDemand = forecasts.reduce(
    (sum, f) => sum + f.permintaanDiprediksi,
    0,
  );
  const avgDemand =
    totalForecasts > 0 ? Math.round(totalPredictedDemand / totalForecasts) : 0;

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

  // Check if stock is sufficient
  const isStockSufficient = (current: number, predicted: number) => {
    return current >= predicted;
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Catat Permintaan Produk
            </h1>
            <p className="text-text-secondary mt-1">
              Catat permintaan produk berdasarkan data historis
            </p>
          </div>
          <Link
            href="/catat-permintaan-material/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-foreground rounded-full hover:bg-primary/90 transition font-medium whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Catat Permintaan Produk Baru
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl shadow-sm">
            <p className="text-text-secondary text-sm">Total Permintaan</p>
            <p className="text-2xl font-bold text-foreground">
              {totalForecasts}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl shadow-sm">
            <p className="text-text-secondary text-sm">Total Stok Saat Ini</p>
            <p className="text-2xl font-bold text-primary">
              {totalCurrentStock}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl shadow-sm">
            <p className="text-text-secondary text-sm">Total Permintaan</p>
            <p className="text-2xl font-bold text-primary">
              {totalPredictedDemand}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl shadow-sm">
            <p className="text-text-secondary text-sm">Rata-rata Permintaan</p>
            <p className="text-2xl font-bold text-primary">{avgDemand}</p>
          </div>
        </div>

        {/* Forecasts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {forecasts.map((forecast) => (
            <div
              key={forecast._id}
              className="bg-card-bg border border-card-border rounded-4xl p-6 transition hover:shadow-lg"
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
                <div className="bg-background p-3 rounded-2xl mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Warehouse className="w-4 h-4 text-text-secondary" />
                    <span className="text-sm font-medium text-text-secondary">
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
                  <span className="text-lg font-bold text-foreground">
                    {forecast.stokSaatIni}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-card-border">
                  <span className="text-sm font-medium text-text-secondary flex items-center gap-1">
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
                  <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-card-bg rounded-lg">
                    <Package className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-800 font-medium">
                      Stok mencukupi
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-800 font-medium">
                      Perlu restock (
                      {forecast.permintaanDiprediksi - forecast.stokSaatIni}{" "}
                      unit)
                    </span>
                  </div>
                )}
              </div>

              {/* Prediction Date */}
              <div className="pt-3 border-t border-card-border mb-4">
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Prediksi untuk: {formatDate(forecast.tanggalPrediksi)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-card-border flex gap-2">
                <Link
                  href={`/catat-permintaan-material/${forecast._id}/detail`}
                  className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:shadow-md transition text-sm font-medium"
                >
                  Detail
                </Link>
                <Link
                  href={`/catat-permintaan-material/${forecast._id}/update`}
                  className="flex-1 text-center px-4 py-2 bg-primary text-foreground rounded-full hover:bg-primary/90 transition text-sm font-medium"
                >
                  Ubah
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {forecasts.length === 0 && (
          <div className="text-center py-12 bg-card-bg border border-card-border rounded-xl shadow-sm">
            <TrendingUp className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada prediksi
            </h3>
            <p className="text-text-secondary mb-6">
              Data prediksi penjualan akan muncul di sini
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
