// @/app/kelola-inventory/[id]/update/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Package, ArrowLeft, CheckCircle, AlertCircle, Warehouse, Hash, TrendingDown } from "lucide-react";
import { Icon } from "@iconify/react";
import { getInventoryById, updateInventory } from "@/lib/actions/inventory";
import { getProducts } from "@/lib/actions/product";
import { getWarehouses } from "@/lib/actions/warehouse";

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdateKelolaInventoryPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [inventoryId, setInventoryId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [products, setProducts] = useState<any[]>([]);
    const [warehouses, setWarehouses] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        produkId: "",
        gudangId: "",
        jumlah: 0,
        stokMinimum: 0,
    });

    // Fetch inventory data and options
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const resolvedParams = await params;
                setInventoryId(resolvedParams.id);

                const [inventoryRes, productsRes, warehousesRes] = await Promise.all([
                    getInventoryById(resolvedParams.id),
                    getProducts(),
                    getWarehouses(),
                ]);

                setProducts(productsRes.data);
                setWarehouses(warehousesRes.data);

                // Pre-fill form with existing inventory data
                setFormData({
                    produkId: inventoryRes.data.produkId._id,
                    gudangId: inventoryRes.data.gudangId._id,
                    jumlah: inventoryRes.data.jumlah,
                    stokMinimum: inventoryRes.data.stokMinimum,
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
        if (!formData.produkId || !formData.gudangId || formData.jumlah <= 0 || formData.stokMinimum <= 0) {
            setError("Semua field harus diisi dengan benar");
            return;
        }

        try {
            setSubmitting(true);
            await updateInventory(inventoryId, {
                produkId: formData.produkId,
                gudangId: formData.gudangId,
                jumlah: formData.jumlah,
                stokMinimum: formData.stokMinimum,
            });

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/kelola-inventory");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal mengupdate inventory");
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
                            <div className="p-3 bg-primary/10 rounded-2xl">
                                <Package className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Edit Inventory
                                </h1>
                                <p className="text-text-secondary mt-1">
                                    Perbarui data inventory
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Inventory berhasil diperbarui!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar inventory...</p>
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
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6 lg:p-8 space-y-6">
                            {/* Product Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Package className="w-4 h-4" />
                                    Produk
                                </label>
                                <select
                                    value={formData.produkId}
                                    onChange={(e) =>
                                        setFormData({ ...formData, produkId: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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

                            {/* Warehouse Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Warehouse className="w-4 h-4" />
                                    Gudang
                                </label>
                                <select
                                    value={formData.gudangId}
                                    onChange={(e) =>
                                        setFormData({ ...formData, gudangId: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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

                            {/* Jumlah */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Hash className="w-4 h-4" />
                                    Jumlah Stok
                                </label>
                                <input
                                    type="number"
                                    value={formData.jumlah || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, jumlah: Number(e.target.value) })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan jumlah stok"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Stok Minimum */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <TrendingDown className="w-4 h-4" />
                                    Stok Minimum
                                </label>
                                <input
                                    type="number"
                                    value={formData.stokMinimum || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, stokMinimum: Number(e.target.value) })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan stok minimum"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                                <p className="text-xs text-text-muted mt-1">
                                    Sistem akan memberikan peringatan jika stok mencapai batas minimum
                                </p>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 px-6 py-3 border border-card-border text-text-secondary rounded-full hover:bg-background transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-foreground rounded-full hover:opacity-90 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    disabled={
                                        submitting ||
                                        !formData.produkId ||
                                        !formData.gudangId ||
                                        formData.jumlah <= 0 ||
                                        formData.stokMinimum <= 0
                                    }
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-foreground"></div>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-5 h-5" />
                                            Simpan Perubahan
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

export default UpdateKelolaInventoryPage;