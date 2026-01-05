// @/app/catat-pembelian/[id]/detail/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { getPurchaseById } from "@/lib/actions/purchase";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Building2,
    Package,
    DollarSign,
    Calendar,
    Layers,
    Mail,
    MapPin,
    ShoppingCart,
    Receipt,
    Tag,
    Download,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Purchase {
    _id: string;
    supplierId: {
        _id: string;
        namaPerusahaan: string;
        email: string;
        kontak: string;
        alamatPerusahaan: string;
        materialYangDiSupply: string[];
    };
    namaMaterial: string;
    unit: string;
    hargaPerUnit: number;
    jumlah: number;
    totalHarga: number;
    createdAt: string;
    updatedAt: string;
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailCatatPembelianPage({ params }: PageProps) {
    const router = useRouter();
    const [purchase, setPurchase] = useState<Purchase | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPurchase = async () => {
            try {
                const { id } = await params;
                const response = await getPurchaseById(id);
                setPurchase(response.data);
            } catch (error) {
                router.push("/catat-pembelian");
            } finally {
                setLoading(false);
            }
        };

        fetchPurchase();
    }, [params, router]);

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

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

    // Generate PDF Invoice
    const generatePDF = () => {
        if (!purchase) return;

        const doc = new jsPDF();

        // Header
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text("INVOICE PEMBELIAN", 105, 20, { align: "center" });

        // Company Info
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("MekarJS ERP System", 105, 28, { align: "center" });
        doc.text("Branch Manager Division", 105, 33, { align: "center" });

        // Invoice Details
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Invoice ID:", 14, 45);
        doc.setFont("helvetica", "normal");
        doc.text(purchase._id, 45, 45);

        doc.setFont("helvetica", "bold");
        doc.text("Tanggal:", 14, 52);
        doc.setFont("helvetica", "normal");
        doc.text(formatDate(purchase.createdAt), 45, 52);

        // Supplier Information
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("Informasi Supplier", 14, 65);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Nama: ${purchase.supplierId.namaPerusahaan}`, 14, 72);
        doc.text(`Email: ${purchase.supplierId.email}`, 14, 79);
        doc.text(`Kontak: ${purchase.supplierId.kontak}`, 14, 86);
        doc.text(`Alamat: ${purchase.supplierId.alamatPerusahaan}`, 14, 93);

        // Material Table
        autoTable(doc, {
            startY: 105,
            head: [['Material', 'Satuan', 'Jumlah', 'Harga per Unit', 'Total']],
            body: [
                [
                    purchase.namaMaterial,
                    purchase.unit,
                    purchase.jumlah.toString(),
                    formatCurrency(purchase.hargaPerUnit),
                    formatCurrency(purchase.totalHarga)
                ]
            ],
            theme: 'grid',
            headStyles: { fillColor: [234, 179, 8] }, // primary color
            styles: { fontSize: 10 },
        });

        // Total
        const finalY = (doc as any).lastAutoTable.finalY || 105;
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("TOTAL PEMBAYARAN:", 120, finalY + 15);
        doc.setFontSize(14);
        doc.text(formatCurrency(purchase.totalHarga), 195, finalY + 15, { align: "right" });

        // Footer
        doc.setFontSize(8);
        doc.setFont("helvetica", "italic");
        doc.text("Terima kasih atas kerjasama Anda", 105, 280, { align: "center" });
        doc.text(`Dicetak pada: ${new Date().toLocaleString("id-ID")}`, 105, 285, { align: "center" });

        // Save PDF
        doc.save(`Invoice-Pembelian-${purchase._id}.pdf`);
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

    if (!purchase) return null;

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/catat-pembelian"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Pembelian</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Pembelian
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Informasi lengkap transaksi pembelian material
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Material Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Package className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Material
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Material</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {purchase.namaMaterial}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Satuan</label>
                                    <div className="mt-1">
                                        <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-foreground rounded-full text-sm font-medium">
                                            <Layers className="w-3.5 h-3.5" />
                                            {purchase.unit}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Supplier Card */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Supplier
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Perusahaan</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {purchase.supplierId.namaPerusahaan}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Email</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Mail className="w-4 h-4 text-text-secondary" />
                                        <p className="text-sm text-foreground">
                                            {purchase.supplierId.email}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Kontak</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <MapPin className="w-4 h-4 text-text-secondary" />
                                        <p className="text-sm text-foreground">
                                            {purchase.supplierId.kontak}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Alamat</label>
                                    <p className="text-sm text-foreground mt-1">
                                        {purchase.supplierId.alamatPerusahaan}
                                    </p>
                                </div>
                                {purchase.supplierId.materialYangDiSupply.length > 0 && (
                                    <div>
                                        <label className="text-sm text-text-secondary mb-2 block">Material yang Disupply</label>
                                        <div className="flex flex-wrap gap-2">
                                            {purchase.supplierId.materialYangDiSupply.map((material, index) => (
                                                <span
                                                    key={index}
                                                    className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-foreground rounded-full text-xs font-medium"
                                                >
                                                    <Tag className="w-3 h-3" />
                                                    {material}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Transaction Details */}
                        <div className="bg-card-bg rounded-3xl p-6 border border-card-border shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <ShoppingCart className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Detail Transaksi
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-3 border-b border-card-border">
                                    <span className="text-text-secondary">Jumlah</span>
                                    <span className="text-lg font-semibold text-foreground">
                                        {purchase.jumlah} {purchase.unit}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-card-border">
                                    <span className="text-text-secondary">Harga per Unit</span>
                                    <span className="text-lg font-semibold text-foreground">
                                        {formatCurrency(purchase.hargaPerUnit)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-4 bg-primary/5 -mx-6 px-6 rounded-2xl">
                                    <span className="text-lg font-semibold text-foreground flex items-center gap-2">
                                        <DollarSign className="w-5 h-5 text-primary" />
                                        Total Harga
                                    </span>
                                    <span className="text-2xl font-bold text-primary">
                                        {formatCurrency(purchase.totalHarga)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Summary Card */}
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-white">
                            <div className="flex items-center gap-2 mb-4">
                                <Receipt className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Ringkasan</h2>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-yellow-100 text-sm">ID Transaksi</p>
                                    <p className="font-mono text-xs mt-1 break-all">
                                        {purchase._id}
                                    </p>
                                </div>
                                <div className="pt-3 border-t border-yellow-400/30">
                                    <p className="text-yellow-100 text-sm">Total Pembayaran</p>
                                    <p className="text-2xl font-bold mt-1">
                                        {formatCurrency(purchase.totalHarga)}
                                    </p>
                                </div>
                            </div>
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
                                        {formatDate(purchase.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(purchase.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/catat-pembelian/${purchase._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Pembelian
                            </Link>
                            <button
                                type="button"
                                onClick={generatePDF}
                                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
                            >
                                <Download className="w-4 h-4" />
                                Cetak Invoice PDF
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}