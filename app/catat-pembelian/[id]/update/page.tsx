// @/app/catat-pembelian/[id]/update/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Building2, Package, Hash, DollarSign, ArrowLeft, CheckCircle, AlertCircle, Search, X, Mail, MapPin, Layers } from "lucide-react";
import { Icon } from "@iconify/react";
import { getPurchaseById, updatePurchase } from "@/lib/actions/purchase";

interface Supplier {
    _id: string;
    namaPerusahaan: string;
    email: string;
    kontak: string;
    alamatPerusahaan: string;
    materialYangDiSupply: string[];
}

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdateCatatPembelianPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [purchaseId, setPurchaseId] = useState<string>("");
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Modal states
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [supplierSearch, setSupplierSearch] = useState("");

    const [formData, setFormData] = useState({
        supplierId: "",
        namaMaterial: "",
        unit: "",
        hargaPerUnit: 0,
        jumlah: 0,
    });

    const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

    // Fetch purchase data and suppliers
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const resolvedParams = await params;
                setPurchaseId(resolvedParams.id);

                const [purchaseRes, suppliersRes] = await Promise.all([
                    getPurchaseById(resolvedParams.id),
                    fetch("/api/suppliers"),
                ]);

                if (!suppliersRes.ok) {
                    throw new Error("Failed to fetch data");
                }

                const suppliersData = await suppliersRes.json();
                setSuppliers(suppliersData.data || []);

                // Pre-fill form with existing purchase data
                setFormData({
                    supplierId: purchaseRes.data.supplierId._id,
                    namaMaterial: purchaseRes.data.namaMaterial,
                    unit: purchaseRes.data.unit,
                    hargaPerUnit: purchaseRes.data.hargaPerUnit,
                    jumlah: purchaseRes.data.jumlah,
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

    // Update selected supplier when supplierId changes
    useEffect(() => {
        if (formData.supplierId) {
            const supplier = suppliers.find((s) => s._id === formData.supplierId);
            setSelectedSupplier(supplier || null);
        } else {
            setSelectedSupplier(null);
        }
    }, [formData.supplierId, suppliers]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        // Validation
        if (!formData.supplierId || !formData.namaMaterial || !formData.unit || formData.hargaPerUnit <= 0 || formData.jumlah <= 0) {
            setError("Semua field harus diisi dengan benar");
            return;
        }

        try {
            setSubmitting(true);
            await updatePurchase(purchaseId, {
                supplierId: formData.supplierId,
                namaMaterial: formData.namaMaterial,
                unit: formData.unit,
                hargaPerUnit: formData.hargaPerUnit,
                jumlah: formData.jumlah,
            });

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/catat-pembelian");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal mengupdate pembelian");
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const calculateTotal = () => {
        if (formData.hargaPerUnit > 0 && formData.jumlah > 0) {
            return formData.hargaPerUnit * formData.jumlah;
        }
        return 0;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Filter suppliers based on search
    const filteredSuppliers = suppliers.filter((supplier) =>
        supplier.namaPerusahaan.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        supplier.email.toLowerCase().includes(supplierSearch.toLowerCase())
    );

    const handleSelectSupplier = (supplier: Supplier) => {
        setFormData({ ...formData, supplierId: supplier._id });
        setShowSupplierModal(false);
        setSupplierSearch("");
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
                                <ShoppingCart className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Edit Pembelian
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Perbarui data transaksi pembelian material
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Pembelian berhasil diperbarui!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar pembelian...</p>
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
                        <div className="bg-card-bg rounded-3xl p-6 lg:p-8 space-y-6 border border-card-border shadow-sm">
                            {/* Supplier Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Building2 className="w-4 h-4" />
                                    Supplier
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowSupplierModal(true)}
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-left flex items-center justify-between hover:bg-primary/5"
                                    disabled={submitting}
                                >
                                    <span className={selectedSupplier ? "text-foreground" : "text-gray-400"}>
                                        {selectedSupplier ? selectedSupplier.namaPerusahaan : "Pilih Supplier"}
                                    </span>
                                    <Building2 className="w-5 h-5 text-gray-400" />
                                </button>
                                {selectedSupplier && (
                                    <div className="mt-2 p-3 bg-primary/5 rounded-xl space-y-1">
                                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                                            <Mail className="w-3.5 h-3.5" />
                                            <span>{selectedSupplier.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                                            <MapPin className="w-3.5 h-3.5" />
                                            <span>{selectedSupplier.kontak}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-sm text-text-secondary">
                                            <Layers className="w-3.5 h-3.5 mt-0.5" />
                                            <span>{selectedSupplier.alamatPerusahaan}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Material Name */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Package className="w-4 h-4" />
                                    Nama Material
                                </label>
                                <input
                                    type="text"
                                    value={formData.namaMaterial}
                                    onChange={(e) =>
                                        setFormData({ ...formData, namaMaterial: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Contoh: Abu Batu, Pasir, Semen"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Unit */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Layers className="w-4 h-4" />
                                    Satuan
                                </label>
                                <input
                                    type="text"
                                    value={formData.unit}
                                    onChange={(e) =>
                                        setFormData({ ...formData, unit: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Contoh: m3, kg, ton"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Price Per Unit */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <DollarSign className="w-4 h-4" />
                                    Harga per Unit
                                </label>
                                <input
                                    type="number"
                                    value={formData.hargaPerUnit || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, hargaPerUnit: Number(e.target.value) })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan harga per unit"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Quantity */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Hash className="w-4 h-4" />
                                    Jumlah {formData.unit && `(${formData.unit})`}
                                </label>
                                <input
                                    type="number"
                                    value={formData.jumlah || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, jumlah: Number(e.target.value) })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan jumlah"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Total Price Display */}
                            {formData.hargaPerUnit > 0 && formData.jumlah > 0 && (
                                <div className="bg-gradient-to-r from-primary/10 to-yellow-100 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-6 h-6 text-primary" />
                                            <span className="text-lg font-medium text-foreground">
                                                Total Harga
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-3xl font-bold text-primary">
                                                {formatCurrency(calculateTotal())}
                                            </p>
                                            <p className="text-sm text-text-secondary mt-1">
                                                {formData.jumlah} {formData.unit} × {formatCurrency(formData.hargaPerUnit)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Submit Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 px-6 py-3 border border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    disabled={submitting || !formData.supplierId || !formData.namaMaterial || !formData.unit || formData.hargaPerUnit <= 0 || formData.jumlah <= 0}
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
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

                {/* Supplier Modal */}
                {showSupplierModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-card-bg rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-card-border shadow-lg">
                            {/* Modal Header */}
                            <div className="p-6 border-b border-card-border">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                        <Building2 className="w-6 h-6 text-primary" />
                                        Pilih Supplier
                                    </h2>
                                    <button
                                        onClick={() => {
                                            setShowSupplierModal(false);
                                            setSupplierSearch("");
                                        }}
                                        className="p-2 hover:bg-primary/10 rounded-full transition"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                {/* Search */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={supplierSearch}
                                        onChange={(e) => setSupplierSearch(e.target.value)}
                                        placeholder="Cari nama atau email supplier..."
                                        className="w-full pl-10 pr-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {filteredSuppliers.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Building2 className="w-16 h-16 text-text-muted mx-auto mb-4" />
                                        <p className="text-text-secondary">Tidak ada supplier ditemukan</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-3">
                                        {filteredSuppliers.map((supplier) => (
                                            <button
                                                key={supplier._id}
                                                type="button"
                                                onClick={() => handleSelectSupplier(supplier)}
                                                className={`p-4 border rounded-2xl text-left transition hover:border-primary hover:bg-primary/5 ${formData.supplierId === supplier._id
                                                        ? "border-primary bg-primary/5"
                                                        : "border-card-border"
                                                    }`}
                                            >
                                                <h3 className="font-semibold text-foreground mb-1">{supplier.namaPerusahaan}</h3>
                                                <div className="flex items-center gap-2 text-sm text-text-secondary mb-1">
                                                    <Mail className="w-3.5 h-3.5" />
                                                    <span>{supplier.email}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-text-secondary mb-1">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    <span>{supplier.kontak}</span>
                                                </div>
                                                <div className="flex items-start gap-2 text-sm text-text-secondary">
                                                    <Layers className="w-3.5 h-3.5 mt-0.5" />
                                                    <span>{supplier.alamatPerusahaan}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default UpdateCatatPembelianPage;