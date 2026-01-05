// @/app/kelola-inventory/[id]/detail/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getInventoryById, deleteInventory } from "@/lib/actions/inventory";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Package,
    Warehouse,
    Hash,
    TrendingDown,
    Calendar,
    Trash2,
    AlertTriangle,
    Tag,
    DollarSign,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import type { Inventory } from "@/types/inventory";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailKelolaInventoryPage({ params }: PageProps) {
    const router = useRouter();
    const [inventory, setInventory] = useState<Inventory | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const { id } = await params;
                const response = await getInventoryById(id);
                setInventory(response.data);
            } catch (error) {
                router.push("/kelola-inventory");
            } finally {
                setLoading(false);
            }
        };

        fetchInventory();
    }, [params, router]);

    // Format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const handleDelete = async () => {
        if (!inventory) return;

        try {
            setDeleting(true);
            await deleteInventory(inventory._id);
            router.push("/kelola-inventory");
        } catch (error: any) {
            alert(error.message || "Gagal menghapus inventory");
            setDeleting(false);
            setShowDeleteModal(false);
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

    if (!inventory) return null;

    // Calculate stock status
    const stockPercentage = Math.min((inventory.jumlah / (inventory.stokMinimum * 3)) * 100, 100);
    const stockStatus = inventory.jumlah <= inventory.stokMinimum
        ? { text: "Perlu restock segera", color: "bg-red-500" }
        : inventory.jumlah <= inventory.stokMinimum * 2
            ? { text: "Stok menipis", color: "bg-orange-500" }
            : { text: "Stok aman", color: "bg-green-500" };

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/kelola-inventory"
                        className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Inventory</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Inventory
                    </h1>
                    <p className="text-text-secondary mt-1">
                        Informasi lengkap inventory produk
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Product Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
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
                                        {inventory.produkId.nama}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Kode SKU</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Tag className="w-4 h-4 text-text-muted" />
                                            <p className="text-sm font-medium text-text-secondary">
                                                {inventory.produkId.kodeSku}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Satuan</label>
                                        <p className="text-sm font-medium text-text-secondary mt-1">
                                            {inventory.produkId.satuan}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Deskripsi</label>
                                    <p className="text-sm text-text-secondary mt-1">
                                        {inventory.produkId.deskripsi}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Harga Jual</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <DollarSign className="w-4 h-4 text-text-muted" />
                                        <p className="text-base font-semibold text-foreground">
                                            {formatCurrency(inventory.produkId.hargaJual)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Warehouse Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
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
                                        {inventory.gudangId.nama}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Kode Gudang</label>
                                    <p className="text-sm text-text-secondary mt-1">
                                        {inventory.gudangId.kode}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Alamat</label>
                                    <p className="text-sm text-text-secondary mt-1">
                                        {inventory.gudangId.alamat}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Stock Card */}
                        <div className="bg-primary rounded-3xl p-6 text-foreground">
                            <div className="flex items-center gap-2 mb-4">
                                <Hash className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Stok</h2>
                            </div>
                            <p className="text-4xl font-bold mb-2">
                                {inventory.jumlah}
                            </p>
                            <p className="text-foreground/80 text-sm mb-4">
                                {inventory.produkId.satuan}
                            </p>

                            {/* Stock Status Bar */}
                            <div className="mb-3">
                                <div className="w-full bg-background/30 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${stockStatus.color}`}
                                        style={{ width: `${stockPercentage}%` }}
                                    />
                                </div>
                                <p className="text-xs text-foreground/80 mt-2">
                                    {stockStatus.text}
                                </p>
                            </div>

                            <div className="pt-3 border-t border-foreground/30">
                                <div className="flex items-center gap-2">
                                    <TrendingDown className="w-4 h-4" />
                                    <span className="text-sm">Stok Minimum</span>
                                </div>
                                <p className="text-2xl font-bold mt-1">
                                    {inventory.stokMinimum}
                                </p>
                            </div>
                        </div>

                        {/* Timeline Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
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
                                        {formatDate(inventory.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(inventory.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/kelola-inventory/${inventory._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-foreground rounded-full hover:opacity-90 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Inventory
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(true)}
                                className="w-full px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" />
                                Hapus Inventory
                            </button>
                        </div>
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-card-bg border border-card-border rounded-3xl w-full max-w-md p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-red-100 rounded-full">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                                <h2 className="text-xl font-bold text-foreground">
                                    Konfirmasi Hapus
                                </h2>
                            </div>
                            <p className="text-text-secondary mb-6">
                                Apakah Anda yakin ingin menghapus inventory <span className="font-semibold">{inventory?.produkId.nama}</span> di <span className="font-semibold">{inventory?.gudangId.nama}</span>? Tindakan ini tidak dapat dibatalkan.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(false)}
                                    className="flex-1 px-4 py-3 border border-card-border text-text-secondary rounded-full hover:bg-background transition font-medium"
                                    disabled={deleting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                                    disabled={deleting}
                                >
                                    {deleting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            Menghapus...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="w-4 h-4" />
                                            Hapus
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}