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
            diproses: "bg-primary/20 text-foreground border border-primary/30",
            sedang_loading: "bg-primary/20 text-foreground border border-primary/30",
            dalam_perjalanan: "bg-primary/20 text-foreground border border-primary/30",
            tiba_di_tujuan: "bg-primary/20 text-foreground border border-primary/30",
            sedang_dibongkar: "bg-primary/20 text-foreground border border-primary/30",
            selesai: "bg-primary/30 text-foreground border border-primary/40",
        };
        return badges[status as keyof typeof badges] || "bg-background text-text-secondary border border-card-border";
    };

    // Get payment status badge
    const getPaymentStatusBadge = (status: string) => {
        const badges = {
            pending: "bg-primary/20 text-foreground border border-primary/30",
            settlement: "bg-primary/30 text-foreground border border-primary/40",
            expire: "bg-red-100 text-red-800 border border-red-200",
            cancel: "bg-background text-text-secondary border border-card-border",
        };
        return badges[status as keyof typeof badges] || "bg-background text-text-secondary border border-card-border";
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
                        className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Order</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Order
                    </h1>
                    <p className="text-text-secondary mt-1">
                        Informasi lengkap pesanan material
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Info Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <ShoppingCart className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Order
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Order ID</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="w-4 h-4 text-text-muted" />
                                        <p className="text-base font-semibold text-foreground">
                                            {order.orderId}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Status Order</label>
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
                                        <label className="text-sm text-text-secondary">Status Pembayaran</label>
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
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <User className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Pelanggan
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Pelanggan</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {order.customerId.nama}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Email</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Mail className="w-4 h-4 text-text-muted" />
                                        <p className="text-sm font-medium text-foreground">
                                            {order.customerId.email}
                                        </p>
                                    </div>
                                </div>
                                {order.customerId.alamat && (
                                    <div>
                                        <label className="text-sm text-text-secondary">Alamat Pengiriman</label>
                                        <div className="flex items-start gap-2 mt-1">
                                            <MapPin className="w-4 h-4 text-text-muted mt-1" />
                                            <p className="text-sm text-foreground">
                                                {order.customerId.alamat}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Product Info Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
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
                                        {order.productId.nama}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Kode SKU</label>
                                        <p className="text-sm font-medium text-foreground mt-1">
                                            {order.productId.kodeSku}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Satuan</label>
                                        <p className="text-sm font-medium text-foreground mt-1">
                                            {order.productId.satuan}
                                        </p>
                                    </div>
                                </div>
                                {order.productId.deskripsi && (
                                    <div>
                                        <label className="text-sm text-text-secondary">Deskripsi</label>
                                        <p className="text-sm text-foreground mt-1">
                                            {order.productId.deskripsi}
                                        </p>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Harga Satuan</label>
                                        <p className="text-base font-semibold text-foreground mt-1">
                                            {formatCurrency(order.productId.hargaJual)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Jumlah</label>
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
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-black shadow-md">
                            <div className="flex items-center gap-2 mb-4">
                                <DollarSign className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Total Pembayaran</h2>
                            </div>
                            <p className="text-3xl font-bold mb-2">
                                {formatCurrency(order.grossAmount)}
                            </p>
                            <p className="text-black/70 text-sm">
                                {order.quantity} {order.productId.satuan} × {formatCurrency(order.productId.hargaJual)}
                            </p>
                        </div>

                        {/* Timeline Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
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
                                        {formatDate(order.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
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
                            <div className="bg-primary/10 rounded-3xl p-6 border border-primary/30 shadow-sm">
                                <div className="flex items-center gap-2 mb-3">
                                    <CreditCard className="w-5 h-5 text-primary" />
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Link Pembayaran
                                    </h2>
                                </div>
                                <a
                                    href={order.paymentUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full px-4 py-3 bg-primary text-black rounded-full hover:bg-primary/90 transition font-medium text-center text-sm shadow-sm"
                                >
                                    Buka Link Pembayaran
                                </a>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/kelola-status-orderan-pembeli-material/${order._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-black rounded-full hover:bg-primary/90 transition font-medium flex items-center justify-center gap-2 shadow-md"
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