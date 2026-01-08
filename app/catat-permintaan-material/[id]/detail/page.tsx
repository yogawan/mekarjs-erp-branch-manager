// @/app/catat-permintaan-material/[id]/detail/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getInventoryForecastById } from "@/lib/actions/forecast";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    TrendingUp,
    Package,
    Warehouse,
    Hash,
    BarChart3,
    Calendar,
    Tag,
    AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import type { InventoryForecast } from "@/types/forecast";
import { formatDate, formatCurrency } from "@/lib/utils/format";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailPermintaanPage({ params }: PageProps) {
    const router = useRouter();
    const [forecast, setForecast] = useState<InventoryForecast | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchForecast = async () => {
            try {
                const { id } = await params;
                const response = await getInventoryForecastById(id);
                setForecast(response.data);
            } catch (error) {
                router.push("/catat-permintaan-material");
            } finally {
                setLoading(false);
            }
        };

        fetchForecast();
    }, [params, router]);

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

    if (!forecast) return null;

    // Check if stock is sufficient
    const isStockSufficient = forecast.stokSaatIni >= forecast.permintaanDiprediksi;
    const stockDifference = forecast.permintaanDiprediksi - forecast.stokSaatIni;

    // Get period badge
    const getPeriodBadge = (periode: string) => {
        const badges = {
            harian: "bg-blue-100 text-blue-800",
            mingguan: "bg-green-100 text-green-800",
            bulanan: "bg-purple-100 text-purple-800",
        };
        return badges[periode as keyof typeof badges] || "bg-gray-100 text-gray-800";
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

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Product Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Package className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Produk
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Produk</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {forecast.produkId?.nama || "Produk Umum"}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Kode SKU</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Tag className="w-4 h-4 text-text-muted" />
                                            <p className="text-sm font-medium text-text-secondary">
                                                {forecast.produkId?.kodeSku || "-"}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Satuan</label>
                                        <p className="text-sm font-medium text-text-secondary mt-1">
                                            {forecast.produkId?.satuan || "-"}
                                        </p>
                                    </div>
                                </div>
                                {forecast.produkId?.deskripsi && (
                                    <div>
                                        <label className="text-sm text-text-secondary">Deskripsi</label>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {forecast.produkId.deskripsi}
                                        </p>
                                    </div>
                                )}
                                {forecast.produkId?.hargaJual && (
                                    <div>
                                        <label className="text-sm text-text-secondary">Harga Jual</label>
                                        <p className="text-base font-semibold text-foreground mt-1">
                                            {formatCurrency(forecast.produkId.hargaJual)}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Warehouse Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Warehouse className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Gudang
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Gudang</label>
                                    <p className="text-base font-medium text-foreground mt-1">
                                        {forecast.gudangId?.nama || "-"}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Kode Gudang</label>
                                    <p className="text-sm text-text-secondary mt-1">
                                        {forecast.gudangId?.kode || "-"}
                                    </p>
                                </div>
                                {forecast.gudangId?.alamat && (
                                    <div>
                                        <label className="text-sm text-text-secondary">Alamat</label>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {forecast.gudangId.alamat}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Forecast Details Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <TrendingUp className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Detail Prediksi
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Periode</label>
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
                                    <label className="text-sm text-text-secondary">Tanggal Prediksi</label>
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
                            <p className="text-4xl font-bold mb-2">
                                {forecast.stokSaatIni}
                            </p>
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
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm">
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
                                            Kekurangan {stockDifference} {forecast.produkId?.satuan || "unit"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Timeline Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Calendar className="w-5 h-5 text-primary" />
                                <h2 className="text-lg font-semibold text-foreground">
                                    Timeline
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
                                        Dibuat
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(forecast.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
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
                                className="w-full px-4 py-3 bg-primary text-foreground rounded-full hover:bg-primary/90 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Permintaan
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}