// @/app/kelola-status-orderan-pembeli-material/[id]/detail/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { getOrderById } from "@/lib/actions/order";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Package,
    User,
    Mail,
    MapPin,
    ShoppingCart,
    DollarSign,
    Calendar,
    Hash,
    CreditCard,
    Truck,
    CheckCircle,
    Clock,
    AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import type { Order } from "@/types/order";
import { formatDate } from "@/lib/utils/format";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailOrderPage({ params }: PageProps) {
    const router = useRouter();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { id } = await params;
                const response = await getOrderById(id);
                setOrder(response.data);
            } catch (error) {
                router.push("/kelola-status-orderan-pembeli-material");
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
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

    if (!order) return null;

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Get order status badge
    const getOrderStatusBadge = (status: string) => {
        const badges = {
            diproses: "bg-blue-100 text-blue-800",
            sedang_loading: "bg-yellow-100 text-yellow-800",
            dalam_perjalanan: "bg-purple-100 text-purple-800",
            tiba_di_tujuan: "bg-indigo-100 text-indigo-800",
            sedang_dibongkar: "bg-orange-100 text-orange-800",
            selesai: "bg-green-100 text-green-800",
        };
        return badges[status as keyof typeof badges] || "bg-gray-100 text-gray-800";
    };

    // Get payment status badge
    const getPaymentStatusBadge = (status: string) => {
        const badges = {
            pending: "bg-yellow-100 text-yellow-800",
            settlement: "bg-green-100 text-green-800",
            expire: "bg-red-100 text-red-800",
            cancel: "bg-gray-100 text-gray-800",
        };
        return badges[status as keyof typeof badges] || "bg-gray-100 text-gray-800";
    };

    // Get order status label
    const getOrderStatusLabel = (status: string) => {
        const labels = {
            diproses: "Diproses",
            sedang_loading: "Sedang Loading",
            dalam_perjalanan: "Dalam Perjalanan",
            tiba_di_tujuan: "Tiba di Tujuan",
            sedang_dibongkar: "Sedang Dibongkar",
            selesai: "Selesai",
        };
        return labels[status as keyof typeof labels] || status;
    };

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/kelola-status-orderan-pembeli-material"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Order</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Order
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Informasi lengkap pesanan material
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Info Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <ShoppingCart className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Order
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-600">Order ID</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="w-4 h-4 text-gray-500" />
                                        <p className="text-base font-semibold text-foreground">
                                            {order.orderId}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-gray-600">Status Order</label>
                                        <div className="mt-1">
                                            <span
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getOrderStatusBadge(order.orderStatus)}`}
                                            >
                                                <Truck className="w-3 h-3" />
                                                {getOrderStatusLabel(order.orderStatus)}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Status Pembayaran</label>
                                        <div className="mt-1">
                                            <span
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusBadge(order.paymentStatus)}`}
                                            >
                                                <CreditCard className="w-3 h-3" />
                                                {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Customer Info Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <User className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Pelanggan
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-600">Nama Pelanggan</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {order.customerId.nama}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600">Email</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Mail className="w-4 h-4 text-gray-500" />
                                        <p className="text-sm font-medium text-gray-700">
                                            {order.customerId.email}
                                        </p>
                                    </div>
                                </div>
                                {order.customerId.alamat && (
                                    <div>
                                        <label className="text-sm text-gray-600">Alamat Pengiriman</label>
                                        <div className="flex items-start gap-2 mt-1">
                                            <MapPin className="w-4 h-4 text-gray-500 mt-1" />
                                            <p className="text-sm text-gray-700">
                                                {order.customerId.alamat}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Product Info Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Package className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Produk
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-600">Nama Produk</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {order.productId.nama}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-gray-600">Kode SKU</label>
                                        <p className="text-sm font-medium text-gray-700 mt-1">
                                            {order.productId.kodeSku}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Satuan</label>
                                        <p className="text-sm font-medium text-gray-700 mt-1">
                                            {order.productId.satuan}
                                        </p>
                                    </div>
                                </div>
                                {order.productId.deskripsi && (
                                    <div>
                                        <label className="text-sm text-gray-600">Deskripsi</label>
                                        <p className="text-sm text-gray-700 mt-1">
                                            {order.productId.deskripsi}
                                        </p>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-gray-600">Harga Satuan</label>
                                        <p className="text-base font-semibold text-foreground mt-1">
                                            {formatCurrency(order.productId.hargaJual)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Jumlah</label>
                                        <p className="text-base font-semibold text-foreground mt-1">
                                            {order.quantity} {order.productId.satuan}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Total Amount Card */}
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-white">
                            <div className="flex items-center gap-2 mb-4">
                                <DollarSign className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Total Pembayaran</h2>
                            </div>
                            <p className="text-3xl font-bold mb-2">
                                {formatCurrency(order.grossAmount)}
                            </p>
                            <p className="text-yellow-100 text-sm">
                                {order.quantity} {order.productId.satuan} × {formatCurrency(order.productId.hargaJual)}
                            </p>
                        </div>

                        {/* Timeline Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Calendar className="w-5 h-5 text-primary" />
                                <h2 className="text-lg font-semibold text-foreground">
                                    Timeline
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wide">
                                        Dibuat
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(order.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(order.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Payment Link Card */}
                        {order.paymentUrl && (
                            <div className="bg-blue-50 rounded-3xl p-6 border border-blue-200">
                                <div className="flex items-center gap-2 mb-3">
                                    <CreditCard className="w-5 h-5 text-blue-600" />
                                    <h2 className="text-lg font-semibold text-blue-900">
                                        Link Pembayaran
                                    </h2>
                                </div>
                                <a
                                    href={order.paymentUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full px-4 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition font-medium text-center text-sm"
                                >
                                    Buka Link Pembayaran
                                </a>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/kelola-status-orderan-pembeli-material/${order._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
                            >
                                <Truck className="w-4 h-4" />
                                Update Status
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}