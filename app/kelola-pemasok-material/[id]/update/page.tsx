// @/kelola-pemasok-material/[id]/update/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Mail, Phone, MapPin, Package, ArrowLeft, CheckCircle, AlertCircle, X } from "lucide-react";
import { Icon } from "@iconify/react";
import { getSupplierById, updateSupplier } from "@/lib/actions/supplier";

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdateKelolaPemasokMaterialPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [supplierId, setSupplierId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        namaPerusahaan: "",
        email: "",
        kontak: "",
        alamatPerusahaan: "",
        materialYangDiSupply: [] as string[],
        isActive: true,
    });

    const [materialInput, setMaterialInput] = useState("");

    // Fetch supplier data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const resolvedParams = await params;
                setSupplierId(resolvedParams.id);

                const supplierRes = await getSupplierById(resolvedParams.id);

                // Pre-fill form with existing supplier data
                setFormData({
                    namaPerusahaan: supplierRes.data.namaPerusahaan,
                    email: supplierRes.data.email,
                    kontak: supplierRes.data.kontak,
                    alamatPerusahaan: supplierRes.data.alamatPerusahaan,
                    materialYangDiSupply: supplierRes.data.materialYangDiSupply,
                    isActive: supplierRes.data.isActive,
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

    const handleAddMaterial = () => {
        const trimmed = materialInput.trim();
        if (trimmed && !formData.materialYangDiSupply.includes(trimmed)) {
            setFormData({
                ...formData,
                materialYangDiSupply: [...formData.materialYangDiSupply, trimmed],
            });
            setMaterialInput("");
        }
    };

    const handleRemoveMaterial = (material: string) => {
        setFormData({
            ...formData,
            materialYangDiSupply: formData.materialYangDiSupply.filter((m) => m !== material),
        });
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddMaterial();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        // Validation
        if (
            !formData.namaPerusahaan ||
            !formData.email ||
            !formData.kontak ||
            !formData.alamatPerusahaan ||
            formData.materialYangDiSupply.length === 0
        ) {
            setError("Semua field harus diisi dengan benar");
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError("Format email tidak valid");
            return;
        }

        try {
            setSubmitting(true);
            await updateSupplier(supplierId, {
                namaPerusahaan: formData.namaPerusahaan,
                email: formData.email,
                kontak: formData.kontak,
                alamatPerusahaan: formData.alamatPerusahaan,
                materialYangDiSupply: formData.materialYangDiSupply,
                isActive: formData.isActive,
            });

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/kelola-pemasok-material");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal mengupdate pemasok material");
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
                                <Building2 className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Edit Pemasok Material
                                </h1>
                                <p className="text-text-secondary mt-1">
                                    Perbarui data pemasok material
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Pemasok berhasil diperbarui!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar pemasok...</p>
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
                            {/* Company Name */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <Building2 className="w-4 h-4" />
                                    Nama Perusahaan
                                </label>
                                <input
                                    type="text"
                                    value={formData.namaPerusahaan}
                                    onChange={(e) =>
                                        setFormData({ ...formData, namaPerusahaan: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Contoh: PT. Pasir Merapi Nusantara"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <Mail className="w-4 h-4" />
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Contoh: support@pasirmerapinusantara.com"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Contact */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <Phone className="w-4 h-4" />
                                    Kontak
                                </label>
                                <input
                                    type="text"
                                    value={formData.kontak}
                                    onChange={(e) =>
                                        setFormData({ ...formData, kontak: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Contoh: +62-813-7766-4002"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Address */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <MapPin className="w-4 h-4" />
                                    Alamat Perusahaan
                                </label>
                                <textarea
                                    value={formData.alamatPerusahaan}
                                    onChange={(e) =>
                                        setFormData({ ...formData, alamatPerusahaan: e.target.value })
                                    }
                                    className="w-full px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none"
                                    placeholder="Contoh: Jl. Magelang – Yogyakarta KM 17, Sleman"
                                    rows={3}
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Materials */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <Package className="w-4 h-4" />
                                    Material yang Di-Supply
                                </label>
                                <div className="space-y-3">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={materialInput}
                                            onChange={(e) => setMaterialInput(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            className="flex-1 px-4 py-3 border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                            placeholder="Contoh: Pasir Vulkanik, Abu Batu, Sirtu Kasar"
                                            disabled={submitting}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddMaterial}
                                            className="px-6 py-3 bg-primary text-white rounded-2xl hover:bg-yellow-600 transition font-medium disabled:opacity-50"
                                            disabled={submitting || !materialInput.trim()}
                                        >
                                            Tambah
                                        </button>
                                    </div>
                                    {formData.materialYangDiSupply.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {formData.materialYangDiSupply.map((material, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary rounded-full"
                                                >
                                                    <span className="text-sm font-medium">{material}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveMaterial(material)}
                                                        className="hover:bg-primary/20 rounded-full p-0.5 transition"
                                                        disabled={submitting}
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Active Status */}
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={formData.isActive}
                                    onChange={(e) =>
                                        setFormData({ ...formData, isActive: e.target.checked })
                                    }
                                    className="w-5 h-5 text-primary border-card-border rounded focus:ring-2 focus:ring-primary"
                                    disabled={submitting}
                                />
                                <label htmlFor="isActive" className="text-sm font-medium text-foreground">
                                    Status Aktif
                                </label>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 px-6 py-3 border border-card-border text-foreground rounded-full hover:bg-background transition font-medium"
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    disabled={
                                        submitting ||
                                        !formData.namaPerusahaan ||
                                        !formData.email ||
                                        !formData.kontak ||
                                        !formData.alamatPerusahaan ||
                                        formData.materialYangDiSupply.length === 0
                                    }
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
            </main>
        </div>
    );
};

export default UpdateKelolaPemasokMaterialPage;