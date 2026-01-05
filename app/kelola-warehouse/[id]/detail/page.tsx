// @/app/kelola-warehouse/[id]/detail/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getWarehouseById, deleteWarehouse } from "@/lib/actions/warehouse";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Warehouse,
    Tag,
    MapPin,
    FileText,
    Calendar,
    Trash2,
    AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";

interface WarehouseData {
    _id: string;
    nama: string;
    kode: string;
    alamat: string;
    deskripsi: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailKelolaWarehousePage({ params }: PageProps) {
    const router = useRouter();
    const [warehouse, setWarehouse] = useState<WarehouseData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchWarehouse = async () => {
            try {
                const { id } = await params;
                const response = await getWarehouseById(id);
                setWarehouse(response.data);
            } catch (error) {
                router.push("/kelola-warehouse");
            } finally {
                setLoading(false);
            }
        };

        fetchWarehouse();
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

    const handleDelete = async () => {
        if (!warehouse) return;

        try {
            setDeleting(true);
            await deleteWarehouse(warehouse._id);
            router.push("/kelola-warehouse");
        } catch (error: any) {
            alert(error.message || "Gagal menghapus warehouse");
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

    if (!warehouse) return null;

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/kelola-warehouse"
                        className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Warehouse</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Warehouse
                    </h1>
                    <p className="text-text-secondary mt-1">
                        Informasi lengkap warehouse
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Warehouse Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Warehouse className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Warehouse
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Warehouse</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {warehouse.nama}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Kode Warehouse</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Tag className="w-4 h-4 text-text-muted" />
                                        <p className="text-sm font-medium text-foreground">
                                            {warehouse.kode}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Alamat</label>
                                    <div className="flex items-start gap-2 mt-1">
                                        <MapPin className="w-4 h-4 text-text-muted mt-0.5" />
                                        <p className="text-sm text-foreground">
                                            {warehouse.alamat}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Deskripsi</label>
                                    <div className="flex items-start gap-2 mt-1">
                                        <FileText className="w-4 h-4 text-text-muted mt-0.5" />
                                        <p className="text-sm text-foreground">
                                            {warehouse.deskripsi}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Summary Card */}
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-white">
                            <div className="flex items-center gap-2 mb-4">
                                <Warehouse className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Ringkasan</h2>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-yellow-100 text-sm">ID Warehouse</p>
                                    <p className="font-mono text-xs mt-1 break-all">
                                        {warehouse._id}
                                    </p>
                                </div>
                                <div className="pt-3 border-t border-yellow-400/30">
                                    <p className="text-yellow-100 text-sm">Kode</p>
                                    <p className="text-xl font-bold mt-1">
                                        {warehouse.kode}
                                    </p>
                                </div>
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
                                        {formatDate(warehouse.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(warehouse.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/kelola-warehouse/${warehouse._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-foreground rounded-full hover:opacity-90 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Warehouse
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(true)}
                                className="w-full px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" />
                                Hapus Warehouse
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
                                Apakah Anda yakin ingin menghapus warehouse <span className="font-semibold">{warehouse?.nama}</span>? Tindakan ini tidak dapat dibatalkan.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(false)}
                                    className="flex-1 px-4 py-3 border border-card-border text-foreground rounded-full hover:bg-background transition font-medium"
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