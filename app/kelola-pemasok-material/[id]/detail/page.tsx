// @/kelola-pemasok-material/[id]/detail/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { getSupplierById } from "@/lib/actions/supplier";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Building2,
    Mail,
    Phone,
    MapPin,
    Package,
    Calendar,
    CheckCircle,
    XCircle,
    Tag,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";

interface Supplier {
    _id: string;
    namaPerusahaan: string;
    email: string;
    kontak: string;
    alamatPerusahaan: string;
    materialYangDiSupply: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailKelolaPemasokMaterialPage({ params }: PageProps) {
    const router = useRouter();
    const [supplier, setSupplier] = useState<Supplier | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSupplier = async () => {
            try {
                const { id } = await params;
                const response = await getSupplierById(id);
                setSupplier(response.data);
            } catch (error) {
                router.push("/kelola-pemasok-material");
            } finally {
                setLoading(false);
            }
        };

        fetchSupplier();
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

    if (!supplier) return null;

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/kelola-pemasok-material"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Pemasok</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Pemasok Material
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Informasi lengkap pemasok material
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Company Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Perusahaan
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-600">Nama Perusahaan</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {supplier.namaPerusahaan}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600">Status</label>
                                    <div className="mt-1">
                                        {supplier.isActive ? (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                                <CheckCircle className="w-3.5 h-3.5" />
                                                Aktif
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                                                <XCircle className="w-3.5 h-3.5" />
                                                Tidak Aktif
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Phone className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Kontak
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-600">Email</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Mail className="w-4 h-4 text-gray-500" />
                                        <p className="text-sm text-gray-700">
                                            {supplier.email}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600">Kontak</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Phone className="w-4 h-4 text-gray-500" />
                                        <p className="text-sm text-gray-700">
                                            {supplier.kontak}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600">Alamat</label>
                                    <div className="flex items-start gap-2 mt-1">
                                        <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                                        <p className="text-sm text-gray-700">
                                            {supplier.alamatPerusahaan}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Materials Card */}
                        <div className="bg-white rounded-3xl p-6 border border-black/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Package className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Material yang Di-Supply
                                </h2>
                            </div>
                            {supplier.materialYangDiSupply.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {supplier.materialYangDiSupply.map((material, index) => (
                                        <span
                                            key={index}
                                            className="inline-flex items-center gap-1 px-3 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium"
                                        >
                                            <Tag className="w-3.5 h-3.5" />
                                            {material}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">Tidak ada material terdaftar</p>
                            )}
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Summary Card */}
                        <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-white">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Ringkasan</h2>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-yellow-100 text-sm">ID Pemasok</p>
                                    <p className="font-mono text-xs mt-1 break-all">
                                        {supplier._id}
                                    </p>
                                </div>
                                <div className="pt-3 border-t border-yellow-400/30">
                                    <p className="text-yellow-100 text-sm">Total Material</p>
                                    <p className="text-2xl font-bold mt-1">
                                        {supplier.materialYangDiSupply.length}
                                    </p>
                                </div>
                            </div>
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
                                        {formatDate(supplier.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(supplier.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/kelola-pemasok-material/${supplier._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Pemasok
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}