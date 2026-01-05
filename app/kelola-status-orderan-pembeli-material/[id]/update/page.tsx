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
                            className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Kembali
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-primary/20 rounded-2xl">
                                <Truck className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Update Status Order
                                </h1>
                                <p className="text-text-secondary mt-1">
                                    Perbarui status pengiriman material
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Order Info Summary */}
                    {order && (
                        <div className="bg-primary/10 border border-primary/30 rounded-2xl p-4 mb-6 shadow-sm">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-primary mb-1">
                                        <Hash className="w-3 h-3" />
                                        <span>Order ID</span>
                                    </div>
                                    <p className="font-semibold text-foreground">{order.orderId}</p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-primary mb-1">
                                        <User className="w-3 h-3" />
                                        <span>Pelanggan</span>
                                    </div>
                                    <p className="font-semibold text-foreground">{order.customerId.nama}</p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-primary mb-1">
                                        <Package className="w-3 h-3" />
                                        <span>Produk</span>
                                    </div>
                                    <p className="font-semibold text-foreground">{order.productId.nama}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-primary/20 border border-primary rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                            <CheckCircle className="w-6 h-6 text-primary" />
                            <div>
                                <p className="font-semibold text-foreground">Status order berhasil diperbarui!</p>
                                <p className="text-sm text-text-secondary">Mengalihkan ke halaman daftar order...</p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                            <AlertCircle className="w-6 h-6 text-red-600" />
                            <div>
                                <p className="font-semibold text-red-900">Terjadi kesalahan</p>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="bg-card-bg rounded-3xl p-6 lg:p-8 space-y-6 border border-card-border shadow-md">
                            {/* Status Order */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <Truck className="w-4 h-4 text-primary" />
                                    Status Pengiriman
                                </label>
                                <select
                                    value={orderStatus}
                                    onChange={(e) =>
                                        setOrderStatus(e.target.value as OrderStatus)
                                    }
                                    className="w-full px-4 py-3 border border-card-border bg-card-bg text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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
                                <p className="text-xs text-text-muted mt-2">
                                    {getStatusDescription(orderStatus)}
                                </p>
                            </div>

                            {/* Status Preview */}
                            <div className="bg-primary/10 rounded-2xl p-6 border border-primary/30">
                                <h3 className="text-sm font-medium text-foreground mb-3">Preview Status</h3>
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-card-bg rounded-xl shadow-sm">
                                        <Truck className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground text-lg">
                                            {getStatusLabel(orderStatus)}
                                        </p>
                                        <p className="text-sm text-text-secondary">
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
                                    className="flex-1 px-6 py-3 border border-card-border bg-background text-foreground rounded-full hover:bg-background/80 transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-black rounded-full hover:bg-primary/90 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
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