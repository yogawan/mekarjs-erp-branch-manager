// @/app/lacak-perpindahan-inventory/[id]/detail/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getInventoryMovementById } from "@/lib/actions/inventoryMovement";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    Package,
    Warehouse,
    Hash,
    Calendar,
    FileText,
    Tag,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import type { InventoryMovement } from "@/types/inventoryMovement";
import { formatDate } from "@/lib/utils/format";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailPerpindahanPage({ params }: PageProps) {
    const router = useRouter();
    const [movement, setMovement] = useState<InventoryMovement | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMovement = async () => {
            try {
                const { id } = await params;
                const response = await getInventoryMovementById(id);
                setMovement(response.data);
            } catch (error) {
                router.push("/lacak-perpindahan-inventory");
            } finally {
                setLoading(false);
            }
        };

        fetchMovement();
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

    if (!movement) return null;

    // Get type badge
    const getTypeBadge = (tipe: string) => {
        const badges = {
            MASUK: "bg-green-100 text-green-800",
            KELUAR: "bg-red-100 text-red-800",
            TRANSFER: "bg-blue-100 text-blue-800",
        };
        return badges[tipe as keyof typeof badges] || "bg-gray-100 text-gray-800";
    };

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/lacak-perpindahan-inventory"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Perpindahan</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Perpindahan Inventory
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Informasi lengkap perpindahan barang
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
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
                                        {movement.produkId.nama}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-gray-600">Kode SKU</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Tag className="w-4 h-4 text-gray-500" />
                                            <p className="text-sm font-medium text-gray-700">
                                                {movement.produkId.kodeSku}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Satuan</label>
                                        <p className="text-sm font-medium text-gray-700 mt-1">
                                            {movement.produkId.satuan}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600">Deskripsi</label>
                                    <p className="text-sm text-gray-700 mt-1">
                                        {movement.produkId.deskripsi}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Movement Details Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <ArrowRight className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Detail Perpindahan
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-600">Tipe Perpindahan</label>
                                    <div className="mt-1">
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getTypeBadge(movement.tipe)}`}
                                        >
                                            {movement.tipe}
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600">Jumlah</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="w-4 h-4 text-gray-500" />
                                        <p className="text-lg font-semibold text-foreground">
                                            {movement.jumlah} {movement.produkId.satuan}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Warehouse Info Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Warehouse className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Gudang
                                </h2>
                            </div>

                            {movement.tipe === "TRANSFER" ? (
                                <div className="space-y-4">
                                    {/* Source Warehouse */}
                                    <div className="bg-red-50 p-4 rounded-2xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Warehouse className="w-4 h-4 text-red-600" />
                                            <label className="text-sm font-medium text-red-600">
                                                Gudang Asal
                                            </label>
                                        </div>
                                        <p className="text-base font-semibold text-foreground">
                                            {movement.gudangAsalId.nama}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {movement.gudangAsalId.kode}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {movement.gudangAsalId.alamat}
                                        </p>
                                    </div>

                                    {/* Arrow */}
                                    <div className="flex justify-center">
                                        <ArrowRight className="w-6 h-6 text-gray-400" />
                                    </div>

                                    {/* Destination Warehouse */}
                                    <div className="bg-green-50 p-4 rounded-2xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Warehouse className="w-4 h-4 text-green-600" />
                                            <label className="text-sm font-medium text-green-600">
                                                Gudang Tujuan
                                            </label>
                                        </div>
                                        <p className="text-base font-semibold text-foreground">
                                            {movement.gudangTujuanId.nama}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {movement.gudangTujuanId.kode}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {movement.gudangTujuanId.alamat}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-gray-600">Nama Gudang</label>
                                        <p className="text-base font-medium text-foreground mt-1">
                                            {movement.gudangAsalId?.nama || movement.gudangTujuanId?.nama || "-"}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Kode Gudang</label>
                                        <p className="text-sm text-gray-700 mt-1">
                                            {movement.gudangAsalId?.kode || movement.gudangTujuanId?.kode || "-"}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Alamat</label>
                                        <p className="text-sm text-gray-700 mt-1">
                                            {movement.gudangAsalId?.alamat || movement.gudangTujuanId?.alamat || "-"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Notes Card */}
                        {movement.catatan && (
                            <div className="bg-white rounded-3xl p-6 border border-black/10">
                                <div className="flex items-center gap-2 mb-4">
                                    <FileText className="w-5 h-5 text-primary" />
                                    <h2 className="text-xl font-semibold text-foreground">
                                        Catatan
                                    </h2>
                                </div>
                                <p className="text-sm text-gray-700">
                                    {movement.catatan}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Quantity Card */}
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-white">
                            <div className="flex items-center gap-2 mb-4">
                                <Hash className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Jumlah Perpindahan</h2>
                            </div>
                            <p className="text-4xl font-bold mb-2">
                                {movement.jumlah}
                            </p>
                            <p className="text-yellow-100 text-sm">
                                {movement.produkId.satuan}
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
                                        {formatDate(movement.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(movement.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/lacak-perpindahan-inventory/${movement._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Perpindahan
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}