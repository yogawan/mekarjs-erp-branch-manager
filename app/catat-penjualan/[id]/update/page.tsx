// @/app/catat-penjualan/[id]/update/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, User, Package, Hash, DollarSign, ArrowLeft, CheckCircle, AlertCircle, Search, X, Mail, MapPin, Tag } from "lucide-react";
import { Icon } from "@iconify/react";
import { getSaleById, updateSale } from "@/lib/actions/sale";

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

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdateCatatPenjualanPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [saleId, setSaleId] = useState<string>("");
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Modal states
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [customerSearch, setCustomerSearch] = useState("");
    const [productSearch, setProductSearch] = useState("");

    const [formData, setFormData] = useState({
        customerId: "",
        productId: "",
        jumlah: 0,
    });

    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    // Fetch sale data, customers and products
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const resolvedParams = await params;
                setSaleId(resolvedParams.id);

                const [saleRes, customersRes, productsRes] = await Promise.all([
                    getSaleById(resolvedParams.id),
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

                // Pre-fill form with existing sale data
                setFormData({
                    customerId: saleRes.data.customerId._id,
                    productId: saleRes.data.productId._id,
                    jumlah: saleRes.data.jumlah,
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

    // Update selected customer when customerId changes
    useEffect(() => {
        if (formData.customerId) {
            const customer = customers.find((c) => c._id === formData.customerId);
            setSelectedCustomer(customer || null);
        } else {
            setSelectedCustomer(null);
        }
    }, [formData.customerId, customers]);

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
            await updateSale(saleId, {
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
            setError(err.message || "Gagal mengupdate penjualan");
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

    // Filter customers based on search
    const filteredCustomers = customers.filter((customer) =>
        customer.nama.toLowerCase().includes(customerSearch.toLowerCase()) ||
        customer.email.toLowerCase().includes(customerSearch.toLowerCase())
    );

    // Filter products based on search
    const filteredProducts = products.filter((product) =>
        product.nama.toLowerCase().includes(productSearch.toLowerCase()) ||
        product.kodeSku.toLowerCase().includes(productSearch.toLowerCase())
    );

    const handleSelectCustomer = (customer: Customer) => {
        setFormData({ ...formData, customerId: customer._id });
        setShowCustomerModal(false);
        setCustomerSearch("");
    };

    const handleSelectProduct = (product: Product) => {
        setFormData({ ...formData, productId: product._id });
        setShowProductModal(false);
        setProductSearch("");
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
                                    Edit Penjualan
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Perbarui data transaksi penjualan
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Penjualan berhasil diperbarui!</p>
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
                        <div className="bg-card-bg rounded-3xl p-6 lg:p-8 space-y-6 border border-card-border shadow-sm">
                            {/* Customer Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <User className="w-4 h-4" />
                                    Pelanggan
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowCustomerModal(true)}
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-left flex items-center justify-between hover:bg-primary/5"
                                    disabled={submitting}
                                >
                                    <span className={selectedCustomer ? "text-foreground" : "text-gray-400"}>
                                        {selectedCustomer ? selectedCustomer.nama : "Pilih Pelanggan"}
                                    </span>
                                    <User className="w-5 h-5 text-gray-400" />
                                </button>
                                {selectedCustomer && (
                                    <div className="mt-2 p-3 bg-primary/5 rounded-xl space-y-1">
                                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                                            <Mail className="w-3.5 h-3.5" />
                                            <span>{selectedCustomer.email}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-sm text-text-secondary">
                                            <MapPin className="w-3.5 h-3.5 mt-0.5" />
                                            <span>{selectedCustomer.alamat}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Product Selection */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Package className="w-4 h-4" />
                                    Produk
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowProductModal(true)}
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-left flex items-center justify-between hover:bg-primary/5"
                                    disabled={submitting}
                                >
                                    <span className={selectedProduct ? "text-foreground" : "text-gray-400"}>
                                        {selectedProduct ? selectedProduct.nama : "Pilih Produk"}
                                    </span>
                                    <Package className="w-5 h-5 text-gray-400" />
                                </button>
                                {selectedProduct && (
                                    <div className="mt-2 p-3 bg-primary/5 rounded-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Tag className="w-3.5 h-3.5 text-primary" />
                                            <span className="text-sm font-medium text-foreground">{selectedProduct.kodeSku}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-text-secondary">Harga Satuan:</span>
                                            <span className="text-sm font-semibold text-foreground">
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
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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
                                            <span className="text-lg font-medium text-foreground">
                                                Total Harga
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-3xl font-bold text-primary">
                                                {formatCurrency(calculateTotal())}
                                            </p>
                                            <p className="text-sm text-text-secondary mt-1">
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
                                    className="flex-1 px-6 py-3 border border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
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
                                            <CheckCircle className="w-5 h-5" />
                                            Simpan Perubahan
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Customer Modal */}
                {showCustomerModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-card-bg rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-card-border shadow-lg">
                            {/* Modal Header */}
                            <div className="p-6 border-b border-card-border">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                        <User className="w-6 h-6 text-primary" />
                                        Pilih Pelanggan
                                    </h2>
                                    <button
                                        onClick={() => {
                                            setShowCustomerModal(false);
                                            setCustomerSearch("");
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
                                        value={customerSearch}
                                        onChange={(e) => setCustomerSearch(e.target.value)}
                                        placeholder="Cari nama atau email pelanggan..."
                                        className="w-full pl-10 pr-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {filteredCustomers.length === 0 ? (
                                    <div className="text-center py-12">
                                        <User className="w-16 h-16 text-text-muted mx-auto mb-4" />
                                        <p className="text-text-secondary">Tidak ada pelanggan ditemukan</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-3">
                                        {filteredCustomers.map((customer) => (
                                            <button
                                                key={customer._id}
                                                type="button"
                                                onClick={() => handleSelectCustomer(customer)}
                                                className={`p-4 border rounded-2xl text-left transition hover:border-primary hover:bg-primary/5 ${formData.customerId === customer._id
                                                        ? "border-primary bg-primary/5"
                                                        : "border-card-border"
                                                    }`}
                                            >
                                                <h3 className="font-semibold text-foreground mb-1">{customer.nama}</h3>
                                                <div className="flex items-center gap-2 text-sm text-text-secondary mb-1">
                                                    <Mail className="w-3.5 h-3.5" />
                                                    <span>{customer.email}</span>
                                                </div>
                                                <div className="flex items-start gap-2 text-sm text-text-secondary">
                                                    <MapPin className="w-3.5 h-3.5 mt-0.5" />
                                                    <span>{customer.alamat}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Product Modal */}
                {showProductModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-card-bg rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-card-border shadow-lg">
                            {/* Modal Header */}
                            <div className="p-6 border-b border-card-border">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                        <Package className="w-6 h-6 text-primary" />
                                        Pilih Produk
                                    </h2>
                                    <button
                                        onClick={() => {
                                            setShowProductModal(false);
                                            setProductSearch("");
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
                                        value={productSearch}
                                        onChange={(e) => setProductSearch(e.target.value)}
                                        placeholder="Cari nama atau kode SKU produk..."
                                        className="w-full pl-10 pr-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {filteredProducts.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
                                        <p className="text-text-secondary">Tidak ada produk ditemukan</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-3">
                                        {filteredProducts.map((product) => (
                                            <button
                                                key={product._id}
                                                type="button"
                                                onClick={() => handleSelectProduct(product)}
                                                className={`p-4 border rounded-2xl text-left transition hover:border-primary hover:bg-primary/5 ${formData.productId === product._id
                                                        ? "border-primary bg-primary/5"
                                                        : "border-card-border"
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <h3 className="font-semibold text-foreground">{product.nama}</h3>
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-foreground rounded-full text-xs font-medium">
                                                        <Tag className="w-3 h-3" />
                                                        {product.kodeSku}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm text-text-secondary">Harga</span>
                                                    <span className="text-sm font-semibold text-primary">
                                                        {formatCurrency(product.hargaJual)} / {product.satuan}
                                                    </span>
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

export default UpdateCatatPenjualanPage;