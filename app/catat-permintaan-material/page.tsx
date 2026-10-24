import { AlertCircle, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Sidebar from "@/components/organisms/Sidebar";
import { getInventoryForecasts } from "@/lib/actions/forecast";
import type { InventoryForecast } from "@/types/forecast";
import ForecastGridClient from "./ForecastGridClient";

export default async function CatatPermintaanMaterialPage() {
  let forecasts: InventoryForecast[] = [];
  let errorMessage: string | null = null;

  try {
    const response = await getInventoryForecasts();
    forecasts = response.data;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal memuat data forecast inventori";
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

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Catat Permintaan Material
            </h1>
            <p className="text-gray-600 mt-1">
              Catat permintaan produk berdasarkan data historis
            </p>
          </div>
          <Link
            href="/catat-permintaan-material/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Catat Permintaan Baru
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Catatan</p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {totalForecasts}
              </p>
            </div>
            <Image
              src="/Total Catatan.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Stok Saat Ini</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {totalCurrentStock}
              </p>
            </div>
            <Image
              src="/Total Stok Saat Ini.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Permintaan</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {totalPredictedDemand}
              </p>
            </div>
            <Image
              src="/Total Permintaan.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">
                Rata-rata Permintaan
              </p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {avgDemand}
              </p>
            </div>
            <Image
              src="/Rata-rata Permintaan.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
        </div>

        {errorMessage && (
          <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">
                  Gagal memuat daftar permintaan material
                </p>
                <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Forecast Grid (Client Component for Search and Filter) */}
        <ForecastGridClient
          initialForecasts={forecasts}
          loadError={errorMessage}
        />
      </main>
    </div>
  );
}
