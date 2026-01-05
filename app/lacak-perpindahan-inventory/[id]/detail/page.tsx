// @/app/lacak-perpindahan-inventory/[id]/detail/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getInventoryMovementById, deleteInventoryMovement } from "@/lib/actions/inventoryMovement";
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
    Trash2,
    X,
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
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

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
            MASUK: "bg-primary/20 text-foreground border border-primary/30",
            KELUAR: "bg-primary/20 text-foreground border border-primary/30",
            TRANSFER: "bg-primary/20 text-foreground border border-primary/30",
        };
        return badges[tipe as keyof typeof badges] || "bg-background text-foreground border border-card-border";
    };

    const handleDelete = async () => {
        if (!movement) return;

        setIsDeleting(true);
        setDeleteError(null);

        try {
            await deleteInventoryMovement(movement._id);
            router.push("/lacak-perpindahan-inventory");
        } catch (error) {
            setDeleteError(error instanceof Error ? error.message : "Gagal menghapus perpindahan inventory");
            setIsDeleting(false);
        }
    };

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/lacak-perpindahan-inventory"
                        className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Perpindahan</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Perpindahan Inventory
                    </h1>
                    <p className="text-text-secondary mt-1">
                        Informasi lengkap perpindahan barang
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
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
                                        {movement.produkId.nama}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Kode SKU</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Tag className="w-4 h-4 text-text-muted" />
                                            <p className="text-sm font-medium text-foreground">
                                                {movement.produkId.kodeSku}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Satuan</label>
                                        <p className="text-sm font-medium text-foreground mt-1">
                                            {movement.produkId.satuan}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Deskripsi</label>
                                    <p className="text-sm text-foreground mt-1">
                                        {movement.produkId.deskripsi}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Movement Details Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <ArrowRight className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Detail Perpindahan
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Tipe Perpindahan</label>
                                    <div className="mt-1">
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getTypeBadge(movement.tipe)}`}
                                        >
                                            {movement.tipe}
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Jumlah</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="w-4 h-4 text-text-muted" />
                                        <p className="text-lg font-semibold text-foreground">
                                            {movement.jumlah} {movement.produkId.satuan}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Warehouse Info Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Warehouse className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Gudang
                                </h2>
                            </div>

                            {movement.tipe === "TRANSFER" ? (
                                <div className="space-y-4">
                                    {/* Source Warehouse */}
                                    <div className="bg-primary/10 p-4 rounded-2xl border border-primary/30">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Warehouse className="w-4 h-4 text-primary" />
                                            <label className="text-sm font-medium text-primary">
                                                Gudang Asal
                                            </label>
                                        </div>
                                        <p className="text-base font-semibold text-foreground">
                                            {movement.gudangAsalId.nama}
                                        </p>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {movement.gudangAsalId.kode}
                                        </p>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {movement.gudangAsalId.alamat}
                                        </p>
                                    </div>

                                    {/* Arrow */}
                                    <div className="flex justify-center">
                                        <ArrowRight className="w-6 h-6 text-text-muted" />
                                    </div>

                                    {/* Destination Warehouse */}
                                    <div className="bg-primary/10 p-4 rounded-2xl border border-primary/30">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Warehouse className="w-4 h-4 text-primary" />
                                            <label className="text-sm font-medium text-primary">
                                                Gudang Tujuan
                                            </label>
                                        </div>
                                        <p className="text-base font-semibold text-foreground">
                                            {movement.gudangTujuanId.nama}
                                        </p>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {movement.gudangTujuanId.kode}
                                        </p>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {movement.gudangTujuanId.alamat}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Nama Gudang</label>
                                        <p className="text-base font-medium text-foreground mt-1">
                                            {movement.gudangAsalId?.nama || movement.gudangTujuanId?.nama || "-"}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Kode Gudang</label>
                                        <p className="text-sm text-foreground mt-1">
                                            {movement.gudangAsalId?.kode || movement.gudangTujuanId?.kode || "-"}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Alamat</label>
                                        <p className="text-sm text-foreground mt-1">
                                            {movement.gudangAsalId?.alamat || movement.gudangTujuanId?.alamat || "-"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Notes Card */}
                        {movement.catatan && (
                            <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <FileText className="w-5 h-5 text-primary" />
                                    <h2 className="text-xl font-semibold text-foreground">
                                        Catatan
                                    </h2>
                                </div>
                                <p className="text-sm text-foreground">
                                    {movement.catatan}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Quantity Card */}
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-black shadow-md">
                            <div className="flex items-center gap-2 mb-4">
                                <Hash className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Jumlah Perpindahan</h2>
                            </div>
                            <p className="text-4xl font-bold mb-2">
                                {movement.jumlah}
                            </p>
                            <p className="text-black/70 text-sm">
                                {movement.produkId.satuan}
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
                                        {formatDate(movement.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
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
                                className="w-full px-4 py-3 bg-primary text-black rounded-full hover:bg-primary/90 transition font-medium flex items-center justify-center gap-2 shadow-md"
                            >
                                Edit Perpindahan
                            </Link>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="w-full px-4 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition font-medium flex items-center justify-center gap-2 shadow-md"
                            >
                                <Trash2 className="w-4 h-4" />
                                Hapus Perpindahan
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-card-bg rounded-3xl p-6 max-w-md w-full border border-card-border shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-semibold text-foreground">
                                Konfirmasi Hapus
                            </h3>
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteError(null);
                                }}
                                className="text-text-muted hover:text-foreground transition"
                                disabled={isDeleting}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                    <Trash2 className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <p className="text-foreground">
                                        Apakah Anda yakin ingin menghapus perpindahan ini?
                                    </p>
                                    <p className="text-sm text-text-secondary mt-1">
                                        Tindakan ini tidak dapat dibatalkan.
                                    </p>
                                </div>
                            </div>

                            {deleteError && (
                                <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                                    <p className="text-sm text-red-600">{deleteError}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteError(null);
                                }}
                                className="flex-1 px-4 py-3 bg-background text-foreground rounded-full hover:bg-background/80 transition font-medium border border-card-border"
                                disabled={isDeleting}
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 px-4 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition font-medium flex items-center justify-center gap-2 shadow-md"
                                disabled={isDeleting}
                            >
                                {isDeleting ? (
                                    <>
                                        <Icon
                                            icon="eos-icons:three-dots-loading"
                                            className="w-5 h-5"
                                        />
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
        </div>
    );
}