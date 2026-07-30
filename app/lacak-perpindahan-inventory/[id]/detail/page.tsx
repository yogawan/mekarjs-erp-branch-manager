"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  FileText,
  Package,
  Pencil,
  Trash2,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import {
  deleteInventoryMovement,
  getInventoryMovementById,
} from "@/lib/actions/inventoryMovement";
import type { InventoryMovement } from "@/types/inventoryMovement";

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

export default function DetailPerpindahanInventoryPage({ params }: PageProps) {
  const router = useRouter();
  const [movement, setMovement] = useState<InventoryMovement | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovement = async () => {
      try {
        const { id } = await params;
        const response = await getInventoryMovementById(id);
        setMovement(response.data);
      } catch (error) {
        setPageError(
          error instanceof Error
            ? error.message
            : "Gagal memuat detail perpindahan inventory",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMovement();
  }, [params]);

  const handleDelete = async () => {
    if (!movement) {
      return;
    }

    try {
      setDeleting(true);
      setDeleteError(null);
      await deleteInventoryMovement(movement._id);
      router.push("/lacak-perpindahan-inventory");
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Gagal menghapus perpindahan inventory",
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

  if (pageError || !movement) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <Link
            href="/lacak-perpindahan-inventory"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Perpindahan</span>
          </Link>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">
              Gagal memuat detail perpindahan inventory
            </p>
            <p className="mt-1 text-sm text-red-700">
              {pageError || "Data perpindahan inventory tidak tersedia."}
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
            href="/lacak-perpindahan-inventory"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Perpindahan</span>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">
            Detail Perpindahan Inventory
          </h1>
          <p className="text-text-secondary mt-1">
            Informasi lengkap mutasi stok antar gudang
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Produk
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Nama Produk</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {movement.produkId.nama}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">SKU</p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {movement.produkId.kodeSku}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Jumlah</p>
                  <p className="text-2xl font-bold text-primary mt-1">
                    {movement.jumlah} {movement.produkId.satuan}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Tipe</p>
                  <span className="mt-1 inline-flex rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-foreground border border-primary/30">
                    {movement.tipe}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Warehouse className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Gudang
                </h2>
              </div>

              {movement.tipe === "TRANSFER" ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-card-border bg-card-bg p-4">
                    <p className="text-xs uppercase tracking-wide text-text-muted">
                      Gudang Asal
                    </p>
                    <p className="mt-2 text-base font-semibold text-foreground">
                      {movement.gudangAsalId?.nama || "-"}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {movement.gudangAsalId?.kode || "-"}
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <ArrowRight className="h-5 w-5 text-text-muted" />
                  </div>
                  <div className="rounded-2xl border border-card-border bg-card-bg p-4">
                    <p className="text-xs uppercase tracking-wide text-text-muted">
                      Gudang Tujuan
                    </p>
                    <p className="mt-2 text-base font-semibold text-foreground">
                      {movement.gudangTujuanId?.nama || "-"}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {movement.gudangTujuanId?.kode || "-"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-card-border bg-card-bg p-4">
                  <p className="text-xs uppercase tracking-wide text-text-muted">
                    Gudang
                  </p>
                  <p className="mt-2 text-base font-semibold text-foreground">
                    {movement.gudangId?.nama || "-"}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {movement.gudangId?.kode || "-"}
                  </p>
                </div>
              )}
            </div>

            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Catatan
                </h2>
              </div>
              <p className="text-sm text-foreground">
                {movement.catatan || "Tidak ada catatan untuk perpindahan ini."}
              </p>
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
                    {formatDate(movement.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Terakhir Diperbarui
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(movement.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                href={`/lacak-perpindahan-inventory/${movement._id}/update`}
                className="w-full px-4 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
              >
                <Pencil className="w-4 h-4" />
                Edit Perpindahan
              </Link>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="w-full px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Hapus Perpindahan
              </button>
            </div>
          </div>
        </div>

        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl border border-card-border bg-background p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-full bg-red-100 p-3">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-foreground">
                  Konfirmasi Hapus
                </h2>
              </div>
              <p className="mb-6 text-text-secondary">
                Apakah Anda yakin ingin menghapus perpindahan untuk produk{" "}
                <span className="font-semibold">{movement.produkId.nama}</span>?
                Tindakan ini tidak dapat dibatalkan.
              </p>
              {deleteError && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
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
                  className="flex-1 rounded-full border-1 border-card-border px-4 py-3 font-medium text-foreground transition hover:bg-primary/5"
                  disabled={deleting}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-3 font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
                  disabled={deleting}
                >
                  <Trash2 className="h-4 w-4" />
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
