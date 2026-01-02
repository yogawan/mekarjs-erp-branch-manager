// @/app/lacak-perpindahan-inventory/[id]/update/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    ArrowLeft,
    CheckCircle,
    AlertCircle,
    Package,
    Warehouse,
    Hash,
    FileText,
} from "lucide-react";
import {
    getInventoryMovementById,
    updateInventoryMovement,
} from "@/lib/actions/inventoryMovement";
import { getProducts } from "@/lib/actions/product";
import { getWarehouses } from "@/lib/actions/warehouse";

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdatePerpindahanPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [movementId, setMovementId] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    const [products, setProducts] = useState<any[]>([]);
    const [warehouses, setWarehouses] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        produkId: "",
        tipe: "",
        jumlah: 0,
        gudangId: "", // For MASUK/KELUAR
        gudangAsalId: "", // For TRANSFER
        gudangTujuanId: "", // For TRANSFER
        catatan: "",
    });

    // Fetch movement data, products and warehouses
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const { id } = await params;
                setMovementId(id);

                const [movementRes, productsRes, warehousesRes] = await Promise.all([
                    getInventoryMovementById(id),
                    getProducts(),
                    getWarehouses(),
                ]);

                setProducts(productsRes.data);
                setWarehouses(warehousesRes.data);

                // Pre-fill form with existing data
                const movement = movementRes.data;
                setFormData({
                    produkId: movement.produkId?._id || "",
                    tipe: movement.tipe,
                    jumlah: movement.jumlah,
                    gudangId: "", // Will be set based on type
                    gudangAsalId: movement.gudangAsalId?._id || "",
                    gudangTujuanId: movement.gudangTujuanId?._id || "",
                    catatan: movement.catatan || "",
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
        if (!formData.produkId || !formData.tipe || formData.jumlah <= 0) {
            setError("Produk, tipe, dan jumlah harus diisi dengan benar");
            return;
        }

        // Validate based on type
        if (formData.tipe === "TRANSFER") {
            if (!formData.gudangAsalId || !formData.gudangTujuanId) {
                setError("Gudang asal dan tujuan harus diisi untuk tipe TRANSFER");
                return;
            }
            if (formData.gudangAsalId === formData.gudangTujuanId) {
                setError("Gudang asal dan tujuan tidak boleh sama");
                return;
            }
        } else {
            if (!formData.gudangId) {
                setError("Gudang harus diisi untuk tipe MASUK/KELUAR");
                return;
            }
        }

        try {
            setSubmitting(true);

            // Prepare data based on type
            const submitData: any = {
                produkId: formData.produkId,
                tipe: formData.tipe,
                jumlah: formData.jumlah,
            };

            if (formData.tipe === "TRANSFER") {
                submitData.gudangAsalId = formData.gudangAsalId;
                submitData.gudangTujuanId = formData.gudangTujuanId;
            } else {
                submitData.gudangId = formData.gudangId;
            }

            if (formData.catatan) {
                submitData.catatan = formData.catatan;
            }

            await updateInventoryMovement(movementId, submitData);

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push(`/lacak-perpindahan-inventory/${movementId}/detail`);
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal mengupdate perpindahan inventory");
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
                        <p className="text-gray-600 mt-4">Memuat data...</p>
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
                                <ArrowRight className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Update Perpindahan Barang
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Perbarui data perpindahan inventory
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
                                    Perpindahan berhasil diupdate!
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
                        <div className="bg-white rounded-3xl p-6 lg:p-8 space-y-6">
                            {/* Product Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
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
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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

                            {/* Type Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <ArrowRight className="w-4 h-4" />
                                    Tipe Perpindahan
                                </label>
                                <select
                                    value={formData.tipe}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            tipe: e.target.value,
                                            // Reset warehouse fields when type changes
                                            gudangId: "",
                                            gudangAsalId: "",
                                            gudangTujuanId: "",
                                        })
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                >
                                    <option value="">Pilih Tipe</option>
                                    <option value="MASUK">Masuk</option>
                                    <option value="KELUAR">Keluar</option>
                                    <option value="TRANSFER">Transfer</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                    {formData.tipe === "MASUK" && "Barang masuk ke gudang"}
                                    {formData.tipe === "KELUAR" && "Barang keluar dari gudang"}
                                    {formData.tipe === "TRANSFER" && "Perpindahan barang antar gudang"}
                                </p>
                            </div>

                            {/* Conditional Warehouse Fields */}
                            {formData.tipe && formData.tipe !== "TRANSFER" && (
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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
                            )}

                            {formData.tipe === "TRANSFER" && (
                                <>
                                    {/* Source Warehouse */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                            <Warehouse className="w-4 h-4 text-red-600" />
                                            Gudang Asal
                                        </label>
                                        <select
                                            value={formData.gudangAsalId}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    gudangAsalId: e.target.value,
                                                })
                                            }
                                            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                            required
                                            disabled={submitting}
                                        >
                                            <option value="">Pilih Gudang Asal</option>
                                            {warehouses.map((warehouse) => (
                                                <option key={warehouse._id} value={warehouse._id}>
                                                    {warehouse.nama} ({warehouse.kode})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Destination Warehouse */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                            <Warehouse className="w-4 h-4 text-green-600" />
                                            Gudang Tujuan
                                        </label>
                                        <select
                                            value={formData.gudangTujuanId}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    gudangTujuanId: e.target.value,
                                                })
                                            }
                                            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                            required
                                            disabled={submitting}
                                        >
                                            <option value="">Pilih Gudang Tujuan</option>
                                            {warehouses.map((warehouse) => (
                                                <option key={warehouse._id} value={warehouse._id}>
                                                    {warehouse.nama} ({warehouse.kode})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}

                            {/* Quantity */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Hash className="w-4 h-4" />
                                    Jumlah
                                </label>
                                <input
                                    type="number"
                                    value={formData.jumlah || ""}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            jumlah: Number(e.target.value),
                                        })
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan jumlah"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <FileText className="w-4 h-4" />
                                    Catatan (Opsional)
                                </label>
                                <textarea
                                    value={formData.catatan}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            catatan: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none"
                                    placeholder="Tambahkan catatan perpindahan..."
                                    rows={3}
                                    disabled={submitting}
                                />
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
                                    className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-primary/90 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <ArrowRight className="w-5 h-5" />
                                            Update Perpindahan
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

export default UpdatePerpindahanPage;