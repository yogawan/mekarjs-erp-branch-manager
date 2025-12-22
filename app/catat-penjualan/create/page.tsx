// @/app/catat-penjualan/create/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, User, Package, Hash, DollarSign, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import { Icon } from "@iconify/react";
import { createSale } from "@/lib/actions/sale";

interface Customer {
    _id: string;
    nama: string;
    email: string;
    alamat: string;
}

interface Product {
    _id: string;
    nama: string;
    kodeSku: string;
    hargaJual: number;
    satuan: string;
}

const CreateCatatPenjualanPage = () => {
    const router = useRouter();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        customerId: "",
        productId: "",
        jumlah: 0,
    });

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    // Fetch customers and products
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [customersRes, productsRes] = await Promise.all([
                    fetch("/api/customers"),
                    fetch("/api/products"),
                ]);

                if (!customersRes.ok || !productsRes.ok) {
                    throw new Error("Failed to fetch data");
                }

                const customersData = await customersRes.json();
                const productsData = await productsRes.json();

                setCustomers(customersData.data || []);
                setProducts(productsData.data || []);
            } catch (err) {
                setError("Gagal memuat data. Silakan refresh halaman.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Update selected product when productId changes
    useEffect(() => {
        if (formData.productId) {
            const product = products.find((p) => p._id === formData.productId);
            setSelectedProduct(product || null);
        } else {
            setSelectedProduct(null);
        }
    }, [formData.productId, products]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        // Validation
        if (!formData.customerId || !formData.productId || formData.jumlah <= 0) {
            setError("Semua field harus diisi dengan benar");
            return;
        }

        try {
            setSubmitting(true);
            await createSale({
                customerId: formData.customerId,
                productId: formData.productId,
                jumlah: formData.jumlah,
            });

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/catat-penjualan");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal membuat penjualan");
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const calculateTotal = () => {
        if (selectedProduct && formData.jumlah > 0) {
            return selectedProduct.hargaJual * formData.jumlah;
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

    if (loading) {
        return (
            <div className="flex">
                <Sidebar />
                <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <Icon
                            icon="eos-icons:three-dots-loading"
                            className="text-primary mx-auto mb-4"
                            width={80}
                            height={80}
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
                                    Catat Penjualan Baru
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Tambahkan transaksi penjualan produk ke pelanggan
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Penjualan berhasil dicatat!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar penjualan...</p>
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
                        <div className="bg-white rounded-3xl p-6 lg:p-8 space-y-6">
                            {/* Customer Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <User className="w-4 h-4" />
                                    Pelanggan
                                </label>
                                <select
                                    value={formData.customerId}
                                    onChange={(e) =>
                                        setFormData({ ...formData, customerId: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                >
                                    <option value="">Pilih Pelanggan</option>
                                    {customers.map((customer) => (
                                        <option key={customer._id} value={customer._id}>
                                            {customer.nama} - {customer.email}
                                        </option>
                                    ))}
                                </select>
                                {formData.customerId && (
                                    <div className="mt-2 p-3 bg-gray-50 rounded-xl">
                                        <p className="text-sm text-gray-600">
                                            {customers.find((c) => c._id === formData.customerId)?.alamat}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Product Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Package className="w-4 h-4" />
                                    Produk
                                </label>
                                <select
                                    value={formData.productId}
                                    onChange={(e) =>
                                        setFormData({ ...formData, productId: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                >
                                    <option value="">Pilih Produk</option>
                                    {products.map((product) => (
                                        <option key={product._id} value={product._id}>
                                            {product.nama} ({product.kodeSku}) - {formatCurrency(product.hargaJual)}/{product.satuan}
                                        </option>
                                    ))}
                                </select>
                                {selectedProduct && (
                                    <div className="mt-2 p-3 bg-blue-50 rounded-xl">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Harga Satuan:</span>
                                            <span className="text-sm font-semibold text-blue-900">
                                                {formatCurrency(selectedProduct.hargaJual)} / {selectedProduct.satuan}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Quantity */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Hash className="w-4 h-4" />
                                    Jumlah {selectedProduct && `(${selectedProduct.satuan})`}
                                </label>
                                <input
                                    type="number"
                                    value={formData.jumlah || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, jumlah: Number(e.target.value) })
                                    }
                                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan jumlah"
                                    min="1"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Total Price Display */}
                            {selectedProduct && formData.jumlah > 0 && (
                                <div className="bg-gradient-to-r from-primary/10 to-yellow-100 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-6 h-6 text-primary" />
                                            <span className="text-lg font-medium text-gray-700">
                                                Total Harga
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-3xl font-bold text-primary">
                                                {formatCurrency(calculateTotal())}
                                            </p>
                                            <p className="text-sm text-gray-600 mt-1">
                                                {formData.jumlah} {selectedProduct.satuan} × {formatCurrency(selectedProduct.hargaJual)}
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
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    disabled={submitting || !formData.customerId || !formData.productId || formData.jumlah <= 0}
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="w-5 h-5" />
                                            Simpan Penjualan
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

export default CreateCatatPenjualanPage;