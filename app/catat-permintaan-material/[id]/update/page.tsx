"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCircle,
  Hash,
  Package,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import {
  getInventoryForecastById,
  updateInventoryForecast,
} from "@/lib/actions/forecast";
import { getProducts } from "@/lib/actions/product";
import { getWarehouses } from "@/lib/actions/warehouse";
import type { Product } from "@/types/product";
import type { Warehouse as WarehouseData } from "@/types/warehouse";

interface PageProps {
  params: Promise<{ id: string }>;
}

function getDateInputValue(value?: string) {
  if (!value) {
    return "";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toISOString().split("T")[0] || "";
}

export default function UpdatePermintaanPage({ params }: PageProps) {
  const router = useRouter();
  const [forecastId, setForecastId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([]);

  const [formData, setFormData] = useState({
    produkId: "",
    gudangId: "",
    stokSaatIni: 0,
    permintaanDiprediksi: 0,
    periode: "",
    tanggalPrediksi: "",
  });

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData((currentValue) => ({
      ...currentValue,
      ...updates,
    }));
    setError(null);
    setSuccess(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const resolvedParams = await params;
        setForecastId(resolvedParams.id);

        const [forecastRes, productsRes, warehousesRes] = await Promise.all([
          getInventoryForecastById(resolvedParams.id),
          getProducts(),
          getWarehouses(),
        ]);

        setProducts(productsRes.data);
        setWarehouses(warehousesRes.data);
        setFormData({
          produkId: forecastRes.data.produkId?._id || "",
          gudangId: forecastRes.data.gudangId?._id || "",
          stokSaatIni: forecastRes.data.stokSaatIni,
          permintaanDiprediksi: forecastRes.data.permintaanDiprediksi,
          periode: forecastRes.data.periode || "",
          tanggalPrediksi: getDateInputValue(forecastRes.data.tanggalPrediksi),
        });
      } catch (fetchError) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Gagal memuat data forecast inventori",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (
      !formData.produkId ||
      !formData.gudangId ||
      formData.stokSaatIni < 0 ||
      formData.permintaanDiprediksi <= 0 ||
      !formData.periode ||
      !formData.tanggalPrediksi
    ) {
      setError("Semua field harus diisi dengan benar");
      return;
    }

    try {
      setSubmitting(true);
      await updateInventoryForecast(forecastId, {
        produkId: formData.produkId,
        gudangId: formData.gudangId,
        stokSaatIni: formData.stokSaatIni,
        permintaanDiprediksi: formData.permintaanDiprediksi,
        periode: formData.periode,
        tanggalPrediksi: formData.tanggalPrediksi,
      });

      setSuccess(true);

      setTimeout(() => {
        router.push(`/catat-permintaan-material/${forecastId}/detail`);
        router.refresh();
      }, 1500);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal memperbarui forecast inventori",
      );
    } finally {
      setSubmitting(false);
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

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
        <div className="w-full max-w-3xl">
          <div className="mb-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-5 h-5" />
              Kembali
            </button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Edit Permintaan Produk
                </h1>
                <p className="text-text-secondary mt-1">
                  Perbarui data prediksi permintaan produk
                </p>
              </div>
            </div>
          </div>

          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">
                  Forecast inventori berhasil diperbarui!
                </p>
                <p className="text-sm text-green-700">
                  Mengalihkan ke halaman detail forecast...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">Terjadi kesalahan</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="bg-background rounded-3xl p-6 lg:p-8 space-y-6 border border-card-border">
              <div className="rounded-2xl border border-card-border bg-background p-4">
                <p className="text-sm font-medium text-foreground">
                  Data forecast dapat diperbarui penuh
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Endpoint update forecast mendukung perubahan produk, gudang,
                  stok, permintaan, periode, dan tanggal prediksi.
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Package className="w-4 h-4" />
                  Produk
                </p>
                <select
                  value={formData.produkId}
                  onChange={(e) => updateFormData({ produkId: e.target.value })}
                  className="w-full px-4 py-3 bg-background text-foreground border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  required
                  disabled={submitting}
                >
                  <option value="">Pilih Produk</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.nama} ({product.kodeSku})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Warehouse className="w-4 h-4" />
                  Gudang
                </p>
                <select
                  value={formData.gudangId}
                  onChange={(e) => updateFormData({ gudangId: e.target.value })}
                  className="w-full px-4 py-3 bg-background text-foreground border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  required
                  disabled={submitting}
                >
                  <option value="">Pilih Gudang</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse._id} value={warehouse._id}>
                      {warehouse.nama} ({warehouse.kode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Hash className="w-4 h-4" />
                  Stok Saat Ini
                </p>
                <input
                  type="number"
                  value={formData.stokSaatIni || ""}
                  onChange={(e) =>
                    updateFormData({ stokSaatIni: Number(e.target.value) })
                  }
                  className="w-full px-4 py-3 bg-background text-foreground border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Masukkan stok saat ini"
                  min="0"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <BarChart3 className="w-4 h-4" />
                  Permintaan Diprediksi
                </p>
                <input
                  type="number"
                  value={formData.permintaanDiprediksi || ""}
                  onChange={(e) =>
                    updateFormData({
                      permintaanDiprediksi: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 bg-background text-foreground border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Masukkan permintaan yang diprediksi"
                  min="1"
                  required
                  disabled={submitting}
                />
                <p className="text-xs text-text-muted mt-1">
                  Jumlah permintaan yang diperkirakan untuk periode ini
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Calendar className="w-4 h-4" />
                  Periode
                </p>
                <select
                  value={formData.periode}
                  onChange={(e) => updateFormData({ periode: e.target.value })}
                  className="w-full px-4 py-3 bg-background text-foreground border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  required
                  disabled={submitting}
                >
                  <option value="">Pilih Periode</option>
                  <option value="harian">Harian</option>
                  <option value="mingguan">Mingguan</option>
                  <option value="bulanan">Bulanan</option>
                </select>
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Calendar className="w-4 h-4" />
                  Tanggal Prediksi
                </p>
                <input
                  type="date"
                  value={formData.tanggalPrediksi}
                  onChange={(e) =>
                    updateFormData({ tanggalPrediksi: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-background text-foreground border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  required
                  disabled={submitting}
                />
                <p className="text-xs text-text-muted mt-1">
                  Tanggal untuk prediksi permintaan ini
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 px-6 py-3 border-1 border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
                  disabled={submitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  disabled={
                    submitting ||
                    !formData.produkId ||
                    !formData.gudangId ||
                    formData.stokSaatIni < 0 ||
                    formData.permintaanDiprediksi <= 0 ||
                    !formData.periode ||
                    !formData.tanggalPrediksi
                  }
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-5 h-5" />
                      Simpan Perubahan
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
