// @/app/catat-permintaan-material/[id]/update/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    TrendingUp,
    ArrowLeft,
    CheckCircle,
    AlertCircle,
    Package,
    Warehouse,
    Hash,
    BarChart3,
    Calendar,
} from "lucide-react";
import {
    getInventoryForecastById,
    updateInventoryForecast,
} from "@/lib/actions/forecast";
import { getProducts } from "@/lib/actions/product";
import { getWarehouses } from "@/lib/actions/warehouse";

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdatePermintaanPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [forecastId, setForecastId] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    const [products, setProducts] = useState<any[]>([]);
    const [warehouses, setWarehouses] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        produkId: "",
        gudangId: "",
        stokSaatIni: 0,
        permintaanDiprediksi: 0,
        periode: "",
        tanggalPrediksi: "",
    });

    // Fetch forecast data, products and warehouses
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const { id } = await params;
                setForecastId(id);

                const [forecastRes, productsRes, warehousesRes] = await Promise.all([
                    getInventoryForecastById(id),
                    getProducts(),
                    getWarehouses(),
                ]);

                setProducts(productsRes.data);
                setWarehouses(warehousesRes.data);

                // Pre-fill form with existing data
                const forecast = forecastRes.data;
                setFormData({
                    produkId: forecast.produkId?._id || "",
                    gudangId: forecast.gudangId?._id || "",
                    stokSaatIni: forecast.stokSaatIni,
                    permintaanDiprediksi: forecast.permintaanDiprediksi,
                    periode: forecast.periode,
                    tanggalPrediksi: forecast.tanggalPrediksi.split("T")[0], // Format to YYYY-MM-DD
                });
            } catch (err) {
                setError("Gagal memuat data. Silakan refresh halaman.");
                console.error(err);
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

        // Validation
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

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push(`/catat-permintaan-material/${forecastId}/detail`);
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal mengupdate permintaan produk");
            console.error(err);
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
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                        <p className="text-text-secondary mt-4">Memuat data...</p>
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
                    {/* Header */}
                    <div className="mb-6">
                        <button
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
                                    Update Permintaan Produk
                                </h1>
                                <p className="text-text-secondary mt-1">
                                    Perbarui data permintaan produk
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">
                                    Permintaan produk berhasil diupdate!
                                </p>
                                <p className="text-sm text-green-700">
                                    Mengalihkan ke halaman detail...
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
                            <AlertCircle className="w-6 h-6 text-red-600" />
                            <div>
                                <p className="font-semibold text-red-900">
                                    Terjadi kesalahan
                                </p>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 lg:p-8 space-y-6 shadow-sm">
                            {/* Product Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Package className="w-4 h-4" />
                                    Produk
                                </label>
                                <select
                                    value={formData.produkId}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            produkId: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-3 bg-card-bg text-foreground border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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

                            {/* Warehouse Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Warehouse className="w-4 h-4" />
                                    Gudang
                                </label>
                                <select
                                    value={formData.gudangId}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            gudangId: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-3 bg-card-bg text-foreground border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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

                            {/* Stok Saat Ini */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Hash className="w-4 h-4" />
                                    Stok Saat Ini
                                </label>
                                <input
                                    type="number"
                                    value={formData.stokSaatIni || ""}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            stokSaatIni: Number(e.target.value),
                                        })
                                    }
                                    className="w-full px-4 py-3 bg-card-bg text-foreground border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan stok saat ini"
                                    min="0"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Permintaan Diprediksi */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <BarChart3 className="w-4 h-4" />
                                    Permintaan Diprediksi
                                </label>
                                <input
                                    type="number"
                                    value={formData.permintaanDiprediksi || ""}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            permintaanDiprediksi: Number(e.target.value),
                                        })
                                    }
                                    className="w-full px-4 py-3 bg-card-bg text-foreground border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan permintaan yang diprediksi"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                                <p className="text-xs text-text-muted mt-1">
                                    Jumlah permintaan yang diperkirakan untuk periode ini
                                </p>
                            </div>

                            {/* Periode */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Calendar className="w-4 h-4" />
                                    Periode
                                </label>
                                <select
                                    value={formData.periode}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            periode: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-3 bg-card-bg text-foreground border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                >
                                    <option value="">Pilih Periode</option>
                                    <option value="harian">Harian</option>
                                    <option value="mingguan">Mingguan</option>
                                    <option value="bulanan">Bulanan</option>
                                </select>
                            </div>

                            {/* Tanggal Prediksi */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Calendar className="w-4 h-4" />
                                    Tanggal Prediksi
                                </label>
                                <input
                                    type="date"
                                    value={formData.tanggalPrediksi}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            tanggalPrediksi: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-3 bg-card-bg text-foreground border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                />
                                <p className="text-xs text-text-muted mt-1">
                                    Tanggal untuk prediksi permintaan ini
                                </p>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 px-6 py-3 border border-card-border text-foreground rounded-full hover:bg-background transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-foreground rounded-full hover:bg-primary/90 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                                            Update Permintaan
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
};

export default UpdatePermintaanPage;