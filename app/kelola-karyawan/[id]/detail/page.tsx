// @/app/kelola-karyawan/[id]/detail/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { getEmployeeById, deleteEmployee } from "@/lib/actions/employee";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    DollarSign,
    Calendar,
    Building2,
    CheckCircle,
    XCircle,
    Trash2,
    X,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import type { Employee } from "@/types/employee";
import { formatDate } from "@/lib/utils/format";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function DetailKaryawanPage({ params }: PageProps) {
    const router = useRouter();
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const { id } = await params;
                const response = await getEmployeeById(id);
                setEmployee(response.data);
            } catch (error) {
                router.push("/kelola-karyawan");
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [params, router]);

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

    if (!employee) return null;

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const handleDelete = async () => {
        if (!employee) return;

        setIsDeleting(true);
        setDeleteError(null);

        try {
            await deleteEmployee(employee._id);
            router.push("/kelola-karyawan");
        } catch (error) {
            setDeleteError(error instanceof Error ? error.message : "Gagal menghapus karyawan");
            setIsDeleting(false);
        }
    };

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/kelola-karyawan"
                        className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Daftar Karyawan</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Karyawan
                    </h1>
                    <p className="text-text-secondary mt-1">
                        Informasi lengkap data karyawan
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Personal Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <User className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Pribadi
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Nama Lengkap</label>
                                    <p className="text-lg font-semibold text-foreground mt-1">
                                        {employee.nama}
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Email</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Mail className="w-4 h-4 text-text-muted" />
                                            <p className="text-sm font-medium text-text-secondary">
                                                {employee.email}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Telepon</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Phone className="w-4 h-4 text-text-muted" />
                                            <p className="text-sm font-medium text-text-secondary">
                                                {employee.telepon}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-text-secondary">Alamat</label>
                                    <div className="flex items-start gap-2 mt-1">
                                        <MapPin className="w-4 h-4 text-text-muted mt-1" />
                                        <p className="text-sm text-text-secondary">
                                            {employee.alamat}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Employment Info Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 className="w-5 h-5 text-primary" />
                                <h2 className="text-xl font-semibold text-foreground">
                                    Informasi Pekerjaan
                                </h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary">Cabang</label>
                                    <p className="text-base font-medium text-foreground mt-1">
                                        {employee.cabangId.namaCabang}
                                    </p>
                                    <p className="text-sm text-text-secondary mt-1">
                                        Kode: {employee.cabangId.kodeCabang}
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-text-secondary">Tanggal Masuk</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Calendar className="w-4 h-4 text-text-muted" />
                                            <p className="text-sm font-medium text-text-secondary">
                                                {formatDate(employee.tanggalMasuk)}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary">Status</label>
                                        <div className="mt-1">
                                            <span
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${employee.status === "aktif"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-red-100 text-red-800"
                                                    }`}
                                            >
                                                {employee.status === "aktif" ? (
                                                    <CheckCircle className="w-3 h-3" />
                                                ) : (
                                                    <XCircle className="w-3 h-3" />
                                                )}
                                                {employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Salary Card */}
                        <div className="bg-primary rounded-3xl p-6 text-foreground">
                            <div className="flex items-center gap-2 mb-4">
                                <DollarSign className="w-5 h-5" />
                                <h2 className="text-lg font-semibold">Gaji</h2>
                            </div>
                            <p className="text-3xl font-bold mb-2">
                                {formatCurrency(employee.gaji)}
                            </p>
                            <p className="text-foreground/80 text-sm">
                                Per bulan
                            </p>
                        </div>

                        {/* Timeline Card */}
                        <div className="bg-card-bg border border-card-border rounded-3xl p-6">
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
                                        {formatDate(employee.createdAt)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase tracking-wide">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm font-medium text-foreground mt-1">
                                        {formatDate(employee.updatedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            <Link
                                href={`/kelola-karyawan/${employee._id}/update`}
                                className="w-full px-4 py-3 bg-primary text-foreground rounded-full hover:opacity-90 transition font-medium flex items-center justify-center gap-2"
                            >
                                Edit Karyawan
                            </Link>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="w-full px-4 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition font-medium flex items-center justify-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" />
                                Hapus Karyawan
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card-bg border border-card-border rounded-3xl p-6 max-w-md w-full">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-semibold text-foreground">
                                Konfirmasi Hapus
                            </h3>
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteError(null);
                                }}
                                className="text-text-muted hover:text-text-secondary transition"
                                disabled={isDeleting}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                    <Trash2 className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <p className="text-text-secondary">
                                        Apakah Anda yakin ingin menghapus karyawan <strong>{employee?.nama}</strong>?
                                    </p>
                                    <p className="text-sm text-text-muted mt-1">
                                        Tindakan ini tidak dapat dibatalkan.
                                    </p>
                                </div>
                            </div>

                            {deleteError && (
                                <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                                    <p className="text-sm text-red-600">{deleteError}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteError(null);
                                }}
                                className="flex-1 px-4 py-3 bg-background text-text-secondary rounded-full hover:opacity-80 transition font-medium"
                                disabled={isDeleting}
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 px-4 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition font-medium flex items-center justify-center gap-2"
                                disabled={isDeleting}
                            >
                                {isDeleting ? (
                                    <>
                                        <Icon
                                            icon="eos-icons:three-dots-loading"
                                            className="w-5 h-5"
                                        />
                                        Menghapus...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="w-4 h-4" />
                                        Hapus
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}