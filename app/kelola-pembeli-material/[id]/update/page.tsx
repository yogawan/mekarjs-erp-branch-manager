// @/app/kelola-pembeli-material/[id]/update/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getCustomerById, updateCustomerStatus } from "@/lib/actions/customer";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, ArrowLeft, CheckCircle, AlertCircle, ToggleLeft, ToggleRight } from "lucide-react";
import { Icon } from "@iconify/react";

interface PageProps {
    params: Promise<{ id: string }>;
}

const UpdateKelolaPembeliMaterialPage = ({ params }: PageProps) => {
    const router = useRouter();
    const [customerId, setCustomerId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [customerData, setCustomerData] = useState({
        nama: "",
        email: "",
        alamat: "",
        isActive: true,
    });

    // Fetch customer data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const resolvedParams = await params;
                setCustomerId(resolvedParams.id);

                const customerRes = await getCustomerById(resolvedParams.id);

                // Pre-fill form with existing customer data
                setCustomerData({
                    nama: customerRes.data.nama,
                    email: customerRes.data.email,
                    alamat: customerRes.data.alamat,
                    isActive: customerRes.data.isActive,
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

        try {
            setSubmitting(true);
            await updateCustomerStatus(customerId, {
                isActive: customerData.isActive,
            });

            setSuccess(true);

            // Redirect after 1.5 seconds
            setTimeout(() => {
                router.push("/kelola-pembeli-material");
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Gagal mengupdate status pembeli");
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
                                <User className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Ubah Status Akun Pembeli
                                </h1>
                                <p className="text-text-secondary mt-1">
                                    Aktifkan atau nonaktifkan akun pembeli material
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <div>
                                <p className="font-semibold text-green-900">Status pembeli berhasil diperbarui!</p>
                                <p className="text-sm text-green-700">Mengalihkan ke halaman daftar pembeli...</p>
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
                            {/* Customer Info (Read-only) */}
                            <div className="bg-background rounded-2xl p-6 space-y-4">
                                <h3 className="text-lg font-semibold text-foreground mb-4">Informasi Pembeli</h3>
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Lengkap</label>
                                    <p className="text-base font-medium text-foreground mt-1">
                                        {customerData.nama}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Email</label>
                                    <p className="text-base font-medium text-foreground mt-1">
                                        {customerData.email}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Alamat</label>
                                    <p className="text-base font-medium text-foreground mt-1">
                                        {customerData.alamat}
                                    </p>
                                </div>
                            </div>

                            {/* Status Toggle */}
                            <div className="border-t border-card-border pt-6">
                                <label className="text-sm font-medium text-foreground mb-3 block">
                                    Status Akun
                                </label>
                                <div className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setCustomerData({ ...customerData, isActive: true })}
                                        className={`flex-1 px-6 py-4 rounded-2xl border-2 transition-all ${customerData.isActive
                                                ? "border-green-500 bg-green-50"
                                                : "border-gray-200 bg-white hover:border-gray-300"
                                            }`}
                                        disabled={submitting}
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            <ToggleRight className={`w-6 h-6 ${customerData.isActive ? "text-green-600" : "text-gray-400"}`} />
                                            <div className="text-left">
                                                <p className={`font-semibold ${customerData.isActive ? "text-green-900" : "text-gray-600"}`}>
                                                    Aktif
                                                </p>
                                                <p className={`text-xs ${customerData.isActive ? "text-green-700" : "text-gray-500"}`}>
                                                    Pembeli dapat melakukan transaksi
                                                </p>
                                            </div>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setCustomerData({ ...customerData, isActive: false })}
                                        className={`flex-1 px-6 py-4 rounded-2xl border-2 transition-all ${!customerData.isActive
                                                ? "border-red-500 bg-red-50"
                                                : "border-gray-200 bg-white hover:border-gray-300"
                                            }`}
                                        disabled={submitting}
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            <ToggleLeft className={`w-6 h-6 ${!customerData.isActive ? "text-red-600" : "text-gray-400"}`} />
                                            <div className="text-left">
                                                <p className={`font-semibold ${!customerData.isActive ? "text-red-900" : "text-gray-600"}`}>
                                                    Tidak Aktif
                                                </p>
                                                <p className={`text-xs ${!customerData.isActive ? "text-red-700" : "text-gray-500"}`}>
                                                    Pembeli tidak dapat melakukan transaksi
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                </div>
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
                                    disabled={submitting}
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

export default UpdateKelolaPembeliMaterialPage;