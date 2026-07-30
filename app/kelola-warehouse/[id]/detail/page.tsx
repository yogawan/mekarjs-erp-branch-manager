"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  FileText,
  MapPin,
  Tag,
  Trash2,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import { deleteWarehouse, getWarehouseById } from "@/lib/actions/warehouse";
import type { Warehouse as WarehouseEntity } from "@/types/warehouse";

interface PageProps {
  params: Promise<{ id: string }>;
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DetailKelolaWarehousePage({ params }: PageProps) {
  const router = useRouter();
  const [warehouse, setWarehouse] = useState<WarehouseEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWarehouse = async () => {
      try {
        const { id } = await params;
        const response = await getWarehouseById(id);
        setWarehouse(response.data);
      } catch (error) {
        setPageError(
          error instanceof Error
            ? error.message
            : "Gagal memuat detail warehouse",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouse();
  }, [params]);

  const handleDelete = async () => {
    if (!warehouse) {
      return;
    }

    try {
      setDeleting(true);
      setDeleteError(null);
      await deleteWarehouse(warehouse._id);
      router.push("/kelola-warehouse");
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Gagal menghapus warehouse",
      );
      setDeleting(false);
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

  if (pageError || !warehouse) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <Link
            href="/kelola-warehouse"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Warehouse</span>
          </Link>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">
              Gagal memuat detail warehouse
            </p>
            <p className="mt-1 text-sm text-red-700">
              {pageError || "Data warehouse tidak tersedia."}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <div className="mb-6">
          <Link
            href="/kelola-warehouse"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Warehouse</span>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">
            Detail Warehouse
          </h1>
          <p className="text-text-secondary mt-1">
            Informasi lengkap warehouse cabang
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Warehouse className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Warehouse
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Nama Warehouse</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {warehouse.nama}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Kode Warehouse</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Tag className="w-4 h-4 text-text-muted" />
                    <span className="inline-flex rounded-full bg-blue-100 px-3 py-1.5 text-sm font-medium text-blue-800">
                      {warehouse.kode}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Alamat</p>
                  <div className="flex items-start gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-text-muted mt-0.5" />
                    <p className="text-sm text-foreground">
                      {warehouse.alamat || "Alamat warehouse belum tersedia"}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Deskripsi</p>
                  <div className="flex items-start gap-2 mt-1">
                    <FileText className="w-4 h-4 text-text-muted mt-0.5" />
                    <p className="text-sm text-foreground">
                      {warehouse.deskripsi || "Belum ada deskripsi warehouse"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Timeline
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Dibuat
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(warehouse.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Terakhir Diperbarui
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(warehouse.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                href={`/kelola-warehouse/${warehouse._id}/update`}
                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
              >
                Edit Warehouse
              </Link>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="w-full px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Hapus Warehouse
              </button>
            </div>
          </div>
        </div>

        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background border border-card-border rounded-3xl w-full max-w-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-100 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-foreground">
                  Konfirmasi Hapus
                </h2>
              </div>
              <p className="text-text-secondary mb-6">
                Apakah Anda yakin ingin menghapus warehouse{" "}
                <span className="font-semibold">{warehouse.nama}</span>?
                Tindakan ini tidak dapat dibatalkan.
              </p>
              {deleteError && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-900">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <p className="text-sm text-red-700">{deleteError}</p>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteError(null);
                  }}
                  className="flex-1 px-4 py-3 border-1 border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
                  disabled={deleting}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                  disabled={deleting}
                >
                  <Trash2 className="w-4 h-4" />
                  {deleting ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
