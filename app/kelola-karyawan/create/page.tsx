// @/app/kelola-karyawan/create/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, ArrowLeft, CheckCircle, AlertCircle, Mail, Phone, MapPin, DollarSign, Calendar, Building2 } from "lucide-react";
import { createEmployee } from "@/lib/actions/employee";
import { getProfile } from "@/lib/actions/profile";

const CreateKaryawanPage = () => {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const [cabangId, setCabangId] = useState("");

    const [formData, setFormData] = useState({
        nama: "",
        email: "",
        telepon: "",
        alamat: "",
        gaji: 0,
        tanggalMasuk: "",
        status: "aktif",
    });

    // Fetch profile to get cabangId
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const profileRes = await getProfile();
                setCabangId(profileRes.branchManager.cabangId._id);
            } catch (err) {
                setError("Gagal memuat data profil. Silakan refresh halaman.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        // Validation
        if (!formData.nama || !formData.email || !formData.telepon || !formData.alamat || formData.gaji <= 0 || !formData.tanggalMasuk) {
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
            await createEmployee({
                cabangId,
                nama: formData.nama,
                email: formData.email,
                telepon: formData.telepon,
                alamat: formData.alamat,
                gaji: formData.gaji,
                tanggalMasuk: formData.tanggalMasuk,
                status: formData.status,
            });

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/kelola-karyawan");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal membuat karyawan");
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
                        <p className="text-text-secondary mt-4">Memuat data...</p>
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
                                <User className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Tambah Karyawan Baru
                                </h1>
                                <p className="text-text-secondary mt-1">
                                    Daftarkan karyawan baru untuk cabang Anda
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Karyawan berhasil dibuat!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar karyawan...</p>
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
                            {/* Nama */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <User className="w-4 h-4" />
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    value={formData.nama}
                                    onChange={(e) =>
                                        setFormData({ ...formData, nama: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan nama lengkap"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Mail className="w-4 h-4" />
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="contoh@email.com"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Telepon */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Phone className="w-4 h-4" />
                                    Nomor Telepon
                                </label>
                                <input
                                    type="tel"
                                    value={formData.telepon}
                                    onChange={(e) =>
                                        setFormData({ ...formData, telepon: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="08xxxxxxxxxx"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Alamat */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <MapPin className="w-4 h-4" />
                                    Alamat
                                </label>
                                <textarea
                                    value={formData.alamat}
                                    onChange={(e) =>
                                        setFormData({ ...formData, alamat: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan alamat lengkap"
                                    rows={3}
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Gaji */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <DollarSign className="w-4 h-4" />
                                    Gaji (Rp)
                                </label>
                                <input
                                    type="number"
                                    value={formData.gaji || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, gaji: Number(e.target.value) })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    placeholder="Masukkan gaji"
                                    min="0"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Tanggal Masuk */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Calendar className="w-4 h-4" />
                                    Tanggal Masuk
                                </label>
                                <input
                                    type="date"
                                    value={formData.tanggalMasuk}
                                    onChange={(e) =>
                                        setFormData({ ...formData, tanggalMasuk: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                />
                            </div>

                            {/* Status */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Building2 className="w-4 h-4" />
                                    Status
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={(e) =>
                                        setFormData({ ...formData, status: e.target.value })
                                    }
                                    className="w-full px-4 py-3 bg-background border border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                    required
                                    disabled={submitting}
                                >
                                    <option value="aktif">Aktif</option>
                                    <option value="nonaktif">Non-Aktif</option>
                                </select>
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
                                        !formData.nama ||
                                        !formData.email ||
                                        !formData.telepon ||
                                        !formData.alamat ||
                                        formData.gaji <= 0 ||
                                        !formData.tanggalMasuk
                                    }
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-foreground"></div>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <User className="w-5 h-5" />
                                            Tambah Karyawan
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

export default CreateKaryawanPage;