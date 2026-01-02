// @/app/kelola-status-orderan-pembeli-material/[id]/update/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Truck, ArrowLeft, CheckCircle, AlertCircle, Package, User, Hash } from "lucide-react";
import { getOrderById, updateOrderStatus } from "@/lib/actions/order";
import { Icon } from "@iconify/react";
import type { Order } from "@/types/order";

interface PageProps {
    params: Promise<{ id: string }>;
}

type OrderStatus = "diproses" | "sedang_loading" | "dalam_perjalanan" | "tiba_di_tujuan" | "sedang_dibongkar" | "selesai";

const UpdateStatusOrderPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const [orderId, setOrderId] = useState("");
    const [order, setOrder] = useState<Order | null>(null);

    const [orderStatus, setOrderStatus] = useState<OrderStatus>("diproses");

    // Fetch order data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const { id } = await params;
                setOrderId(id);

                const orderRes = await getOrderById(id);
                const orderData = orderRes.data;
                setOrder(orderData);

                // Pre-fill form with existing data
                setOrderStatus(orderData.orderStatus as OrderStatus);
            } catch (err) {
                setError("Gagal memuat data order. Silakan coba lagi.");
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

        try {
            setSubmitting(true);
            await updateOrderStatus(orderId, orderStatus);

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/kelola-status-orderan-pembeli-material");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal memperbarui status order");
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    // Get status label
    const getStatusLabel = (status: OrderStatus) => {
        const labels = {
            diproses: "Diproses",
            sedang_loading: "Sedang Loading",
            dalam_perjalanan: "Dalam Perjalanan",
            tiba_di_tujuan: "Tiba di Tujuan",
            sedang_dibongkar: "Sedang Dibongkar",
            selesai: "Selesai",
        };
        return labels[status];
    };

    // Get status description
    const getStatusDescription = (status: OrderStatus) => {
        const descriptions = {
            diproses: "Order sedang diproses dan disiapkan",
            sedang_loading: "Material sedang dimuat ke kendaraan",
            dalam_perjalanan: "Material dalam perjalanan menuju lokasi",
            tiba_di_tujuan: "Material telah tiba di lokasi tujuan",
            sedang_dibongkar: "Material sedang dibongkar di lokasi",
            selesai: "Pengiriman telah selesai",
        };
        return descriptions[status];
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
                    {/* Header */}
                    <div className="mb-6">
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Kembali
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-primary/10 rounded-2xl">
                                <Truck className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Update Status Order
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Perbarui status pengiriman material
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Order Info Summary */}
                    {order && (
                        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-blue-600 mb-1">
                                        <Hash className="w-3 h-3" />
                                        <span>Order ID</span>
                                    </div>
                                    <p className="font-semibold text-blue-900">{order.orderId}</p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-blue-600 mb-1">
                                        <User className="w-3 h-3" />
                                        <span>Pelanggan</span>
                                    </div>
                                    <p className="font-semibold text-blue-900">{order.customerId.nama}</p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-blue-600 mb-1">
                                        <Package className="w-3 h-3" />
                                        <span>Produk</span>
                                    </div>
                                    <p className="font-semibold text-blue-900">{order.productId.nama}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Status order berhasil diperbarui!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar order...</p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
                            <AlertCircle className="w-6 h-6 text-red-600" />
                            <div>
                                <p className="font-semibold text-red-900">Terjadi kesalahan</p>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="bg-white rounded-3xl p-6 lg:p-8 space-y-6">
                            {/* Status Order */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Truck className="w-4 h-4" />
                                    Status Pengiriman
                                </label>
                                <select
                                    value={orderStatus}
                                    onChange={(e) =>
                                        setOrderStatus(e.target.value as OrderStatus)
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                >
                                    <option value="diproses">📋 Diproses</option>
                                    <option value="sedang_loading">📦 Sedang Loading</option>
                                    <option value="dalam_perjalanan">🚚 Dalam Perjalanan</option>
                                    <option value="tiba_di_tujuan">📍 Tiba di Tujuan</option>
                                    <option value="sedang_dibongkar">🏗️ Sedang Dibongkar</option>
                                    <option value="selesai">✅ Selesai</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-2">
                                    {getStatusDescription(orderStatus)}
                                </p>
                            </div>

                            {/* Status Preview */}
                            <div className="bg-gradient-to-br from-primary/10 to-yellow-100 rounded-2xl p-6 border border-primary/20">
                                <h3 className="text-sm font-medium text-gray-700 mb-3">Preview Status</h3>
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-white rounded-xl shadow-sm">
                                        <Truck className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground text-lg">
                                            {getStatusLabel(orderStatus)}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {getStatusDescription(orderStatus)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-5 h-5" />
                                            Update Status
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

export default UpdateStatusOrderPage;